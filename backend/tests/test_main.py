import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database.session import Base, get_db
from app.main import app

SQLALCHEMY_TEST_DATABASE_URL = "sqlite:///:memory:"

engine = create_engine(
    SQLALCHEMY_TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


@pytest.fixture(autouse=True)
def reset_database():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield


def _register_and_login(name: str, email: str, password: str = "Password@123") -> dict[str, str]:
    reg_res = client.post(
        "/api/auth/register",
        json={"name": name, "email": email, "password": password},
    )
    assert reg_res.status_code == 201
    login_res = client.post(
        "/api/auth/login",
        json={"email": email, "password": password},
    )
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_health_check():
    """Verify the health check endpoint returns HTTP 200."""
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_auth_categories_and_expenses_flow():
    """Verify register, login, budget, category CRUD, expense CRUD, filtering, summary, and export."""
    headers = _register_and_login("Alice", "alice@example.com")

    me_res = client.get("/api/auth/me", headers=headers)
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "alice@example.com"

    budget_res = client.put("/api/auth/budget", json={"monthly_budget": 100.0}, headers=headers)
    assert budget_res.status_code == 200
    assert budget_res.json()["monthly_budget"] == 100.0

    food_cat = client.post(
        "/api/categories/",
        json={"name": "Food", "color": "#0D9488"},
        headers=headers,
    )
    assert food_cat.status_code == 201
    food_id = food_cat.json()["id"]

    travel_cat = client.post(
        "/api/categories/",
        json={"name": "Travel", "color": "#2563EB"},
        headers=headers,
    )
    assert travel_cat.status_code == 201
    travel_id = travel_cat.json()["id"]

    exp1 = client.post(
        "/api/expenses/",
        json={
            "title": "Team Lunch",
            "amount": 24.5,
            "date": "2026-12-05",
            "notes": "Bistro salad",
            "category_id": food_id,
        },
        headers=headers,
    )
    assert exp1.status_code == 201
    exp1_id = exp1.json()["id"]

    exp2 = client.post(
        "/api/expenses/",
        json={
            "title": "Airport Taxi",
            "amount": 40.0,
            "date": "2026-12-06",
            "notes": "Morning flight",
            "category_id": travel_id,
        },
        headers=headers,
    )
    assert exp2.status_code == 201

    # Newest first ordering + pagination
    list_res = client.get("/api/expenses/?page=1&limit=1", headers=headers)
    assert list_res.status_code == 200
    body = list_res.json()
    assert body["total"] == 2
    assert body["total_pages"] == 2
    assert body["filtered_total_amount"] == 64.5
    assert body["items"][0]["title"] == "Airport Taxi"

    # Search by notes & filter by category
    search_res = client.get("/api/expenses/?search=bistro", headers=headers)
    assert search_res.status_code == 200
    assert search_res.json()["total"] == 1
    assert search_res.json()["items"][0]["title"] == "Team Lunch"

    cat_filter = client.get(f"/api/expenses/?category_id={travel_id}", headers=headers)
    assert cat_filter.status_code == 200
    assert cat_filter.json()["total"] == 1
    assert cat_filter.json()["items"][0]["title"] == "Airport Taxi"

    # Update expense
    upd_res = client.put(
        f"/api/expenses/{exp1_id}",
        json={"amount": 30.0, "notes": "Updated lunch"},
        headers=headers,
    )
    assert upd_res.status_code == 200
    assert upd_res.json()["amount"] == 30.0

    # Summary check
    summary_res = client.get("/api/expenses/summary", headers=headers)
    assert summary_res.status_code == 200
    summary = summary_res.json()
    assert summary["total_spent"] == 70.0
    assert summary["monthly_budget"] == 100.0
    assert len(summary["by_category"]) == 2
    assert len(summary["by_month"]) == 1

    # CSV export check
    export_res = client.get("/api/expenses/export", headers=headers)
    assert export_res.status_code == 200
    assert "text/csv" in export_res.headers["content-type"]
    assert "Airport Taxi" in export_res.text

    # Delete category clears category_id on linked expense
    del_cat = client.delete(f"/api/categories/{food_id}", headers=headers)
    assert del_cat.status_code == 204
    refetched = client.get("/api/expenses/?search=Updated", headers=headers)
    assert refetched.json()["items"][0]["category_id"] is None

    # Delete expense
    del_exp = client.delete(f"/api/expenses/{exp1_id}", headers=headers)
    assert del_exp.status_code == 204


def test_user_data_isolation():
    """Ensure users cannot view or modify another user's categories or expenses."""
    alice_headers = _register_and_login("Alice", "alice2@example.com")
    bob_headers = _register_and_login("Bob", "bob@example.com")

    cat_res = client.post(
        "/api/categories/",
        json={"name": "Bills", "color": "#D97706"},
        headers=alice_headers,
    )
    cat_id = cat_res.json()["id"]

    exp_res = client.post(
        "/api/expenses/",
        json={"title": "Internet", "amount": 55.0, "date": "2026-12-01", "category_id": cat_id},
        headers=alice_headers,
    )
    exp_id = exp_res.json()["id"]

    assert client.get("/api/expenses/", headers=bob_headers).json()["total"] == 0
    assert client.get("/api/categories/", headers=bob_headers).json() == []
    assert client.put(f"/api/expenses/{exp_id}", json={"amount": 1.0}, headers=bob_headers).status_code == 404
    assert client.delete(f"/api/expenses/{exp_id}", headers=bob_headers).status_code == 404
    assert client.delete(f"/api/categories/{cat_id}", headers=bob_headers).status_code == 404


def test_input_validation_rules():
    """Verify strict regex validation for email, password, name, category, and expense fields."""
    bad_email = client.post(
        "/api/auth/register",
        json={"name": "Alice", "email": "not-an-email", "password": "Password@123"},
    )
    assert bad_email.status_code == 422

    weak_passwords = [
        "short1!",          # < 8 chars
        "alllowercase1!",   # no uppercase
        "ALLUPPERCASE1!",   # no lowercase
        "NoNumbersHere!",   # no digit
        "NoSpecialChar1",   # no special char
        "Has Space1!",      # whitespace
    ]
    for pwd in weak_passwords:
        res = client.post(
            "/api/auth/register",
            json={"name": "Alice", "email": "valid@example.com", "password": pwd},
        )
        assert res.status_code == 422

    bad_name = client.post(
        "/api/auth/register",
        json={"name": "1", "email": "valid@example.com", "password": "Password@123"},
    )
    assert bad_name.status_code == 422

    headers = _register_and_login("Alice", "alice_val@example.com")

    bad_cat = client.post(
        "/api/categories/",
        json={"name": "!", "color": "red"},
        headers=headers,
    )
    assert bad_cat.status_code == 422

    bad_exp = client.post(
        "/api/expenses/",
        json={"title": "A", "amount": 12.345, "date": "2026-12-06"},
        headers=headers,
    )
    assert bad_exp.status_code == 422
