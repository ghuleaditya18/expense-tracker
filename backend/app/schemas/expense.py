import datetime
import re
from pydantic import BaseModel, ConfigDict, Field, field_validator

TITLE_REGEX = re.compile(r"^[A-Za-z0-9][A-Za-z0-9\s.,&'()/_-]{1,149}$")


def _validate_title_value(value: str) -> str:
    cleaned = value.strip()
    if not TITLE_REGEX.match(cleaned):
        raise ValueError(
            "Title must be 2–150 characters and start with a letter or number"
        )
    return cleaned


def _validate_amount_value(value: float) -> float:
    if round(value, 2) != value:
        raise ValueError("Amount can have at most 2 decimal places")
    return value


class ExpenseCreate(BaseModel):
    title: str = Field(min_length=2, max_length=150)
    amount: float = Field(gt=0)
    date: datetime.date
    notes: str | None = Field(default=None, max_length=500)
    category_id: int | None = None

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str) -> str:
        return _validate_title_value(value)

    @field_validator("amount")
    @classmethod
    def validate_amount(cls, value: float) -> float:
        return _validate_amount_value(value)

    @field_validator("notes")
    @classmethod
    def normalize_notes(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class ExpenseUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=150)
    amount: float | None = Field(default=None, gt=0)
    date: datetime.date | None = None
    notes: str | None = Field(default=None, max_length=500)
    category_id: int | None = None

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return _validate_title_value(value)

    @field_validator("amount")
    @classmethod
    def validate_amount(cls, value: float | None) -> float | None:
        if value is None:
            return None
        return _validate_amount_value(value)

    @field_validator("notes")
    @classmethod
    def normalize_notes(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned or None


class ExpenseOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    amount: float
    date: datetime.date
    notes: str | None = None
    category_id: int | None = None
    user_id: int


class ExpenseListOut(BaseModel):
    items: list[ExpenseOut]
    total: int
    page: int
    limit: int
    total_pages: int
    filtered_total_amount: float


class CategorySummaryItem(BaseModel):
    category_id: int | None
    category_name: str
    color: str
    total: float
    count: int


class MonthSummaryItem(BaseModel):
    month: str
    total: float
    count: int


class ExpenseSummaryOut(BaseModel):
    total_spent: float
    current_month_spent: float
    monthly_budget: float | None
    total_count: int
    by_category: list[CategorySummaryItem]
    by_month: list[MonthSummaryItem]
