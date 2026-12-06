import csv
import datetime
import io
import math
from collections import defaultdict

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import StreamingResponse
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.dependencies.auth import get_current_user
from app.models.category import Category
from app.models.expense import Expense
from app.models.user import User
from app.schemas.expense import (
    CategorySummaryItem,
    ExpenseCreate,
    ExpenseListOut,
    ExpenseOut,
    ExpenseSummaryOut,
    ExpenseUpdate,
    MonthSummaryItem,
)

router = APIRouter()


def _validate_category_ownership(db: Session, category_id: int | None, user_id: int) -> None:
    """Ensure a referenced category exists and belongs to the user."""
    if category_id is None:
        return
    category = (
        db.query(Category)
        .filter(Category.id == category_id, Category.user_id == user_id)
        .first()
    )
    if not category:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")


def _build_filtered_query(
    db: Session,
    user_id: int,
    category_id: int | None = None,
    start_date: datetime.date | None = None,
    end_date: datetime.date | None = None,
    search: str | None = None,
):
    """Build a filtered SQLAlchemy query for a user's expenses."""
    query = db.query(Expense).filter(Expense.user_id == user_id)
    if category_id is not None:
        if category_id == 0:
            query = query.filter(Expense.category_id.is_(None))
        else:
            query = query.filter(Expense.category_id == category_id)
    if start_date is not None:
        query = query.filter(Expense.date >= start_date)
    if end_date is not None:
        query = query.filter(Expense.date <= end_date)
    if search and search.strip():
        pattern = f"%{search.strip()}%"
        query = query.filter(or_(Expense.title.ilike(pattern), Expense.notes.ilike(pattern)))
    return query


@router.get("/", response_model=ExpenseListOut)
def list_expenses(
    category_id: int | None = None,
    start_date: datetime.date | None = None,
    end_date: datetime.date | None = None,
    search: str | None = None,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List paginated expenses for the current user ordered newest first."""
    base_query = _build_filtered_query(
        db,
        current_user.id,
        category_id=category_id,
        start_date=start_date,
        end_date=end_date,
        search=search,
    )
    total = base_query.count()
    filtered_total_amount = float(
        base_query.with_entities(func.coalesce(func.sum(Expense.amount), 0.0)).scalar() or 0.0
    )
    total_pages = max(1, math.ceil(total / limit))
    items = (
        base_query.order_by(Expense.date.desc(), Expense.id.desc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )
    return ExpenseListOut(
        items=items,
        total=total,
        page=page,
        limit=limit,
        total_pages=total_pages,
        filtered_total_amount=round(filtered_total_amount, 2),
    )


@router.get("/summary", response_model=ExpenseSummaryOut)
def get_expense_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return all-time, monthly, and per-category spending totals for the current user."""
    expenses = db.query(Expense).filter(Expense.user_id == current_user.id).all()
    categories = {
        cat.id: cat
        for cat in db.query(Category).filter(Category.user_id == current_user.id).all()
    }

    today = datetime.date.today()
    current_month_key = today.strftime("%Y-%m")

    total_spent = 0.0
    current_month_spent = 0.0
    category_totals: dict[int | None, dict] = {}
    month_totals: dict[str, dict] = defaultdict(lambda: {"total": 0.0, "count": 0})

    for exp in expenses:
        amount = float(exp.amount)
        total_spent += amount

        month_key = exp.date.strftime("%Y-%m")
        if month_key == current_month_key:
            current_month_spent += amount

        month_totals[month_key]["total"] += amount
        month_totals[month_key]["count"] += 1

        cat_id = exp.category_id
        if cat_id not in category_totals:
            cat = categories.get(cat_id)
            category_totals[cat_id] = {
                "category_id": cat_id,
                "category_name": cat.name if cat else "Uncategorized",
                "color": cat.color if cat else "#94a3b8",
                "total": 0.0,
                "count": 0,
            }
        category_totals[cat_id]["total"] += amount
        category_totals[cat_id]["count"] += 1

    by_category = [
        CategorySummaryItem(
            category_id=item["category_id"],
            category_name=item["category_name"],
            color=item["color"],
            total=round(item["total"], 2),
            count=item["count"],
        )
        for item in sorted(category_totals.values(), key=lambda x: x["total"], reverse=True)
    ]

    by_month = [
        MonthSummaryItem(month=month, total=round(data["total"], 2), count=data["count"])
        for month, data in sorted(month_totals.items())
    ]

    return ExpenseSummaryOut(
        total_spent=round(total_spent, 2),
        current_month_spent=round(current_month_spent, 2),
        monthly_budget=current_user.monthly_budget,
        total_count=len(expenses),
        by_category=by_category,
        by_month=by_month,
    )


@router.get("/export")
def export_expenses_csv(
    category_id: int | None = None,
    start_date: datetime.date | None = None,
    end_date: datetime.date | None = None,
    search: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Export filtered expenses for the current user as a CSV download."""
    expenses = (
        _build_filtered_query(
            db,
            current_user.id,
            category_id=category_id,
            start_date=start_date,
            end_date=end_date,
            search=search,
        )
        .order_by(Expense.date.desc(), Expense.id.desc())
        .all()
    )
    categories = {
        cat.id: cat.name
        for cat in db.query(Category).filter(Category.user_id == current_user.id).all()
    }

    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(["Date", "Title", "Category", "Amount", "Notes"])
    for exp in expenses:
        writer.writerow([
            exp.date.isoformat(),
            exp.title,
            categories.get(exp.category_id, "Uncategorized"),
            f"{exp.amount:.2f}",
            exp.notes or "",
        ])

    buffer.seek(0)
    return StreamingResponse(
        iter([buffer.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=expenses.csv"},
    )


@router.post("/", response_model=ExpenseOut, status_code=status.HTTP_201_CREATED)
def create_expense(
    payload: ExpenseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a new expense entry for the current user."""
    _validate_category_ownership(db, payload.category_id, current_user.id)
    expense = Expense(**payload.model_dump(), user_id=current_user.id)
    db.add(expense)
    db.commit()
    db.refresh(expense)
    return expense


@router.put("/{expense_id}", response_model=ExpenseOut)
def update_expense(
    expense_id: int,
    payload: ExpenseUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update an existing expense owned by the current user."""
    expense = (
        db.query(Expense)
        .filter(Expense.id == expense_id, Expense.user_id == current_user.id)
        .first()
    )
    if not expense:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Expense not found")

    updates = payload.model_dump(exclude_unset=True)
    if "category_id" in updates:
        _validate_category_ownership(db, updates["category_id"], current_user.id)

    for field, value in updates.items():
        setattr(expense, field, value)

    db.commit()
    db.refresh(expense)
    return expense


@router.delete("/{expense_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_expense(
    expense_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete an expense owned by the current user."""
    expense = (
        db.query(Expense)
        .filter(Expense.id == expense_id, Expense.user_id == current_user.id)
        .first()
    )
    if not expense:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Expense not found")
    db.delete(expense)
    db.commit()
