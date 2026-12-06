# LedgerFlow — Personal Expense Tracker

Full-stack personal expense tracker built with **React (Vite)**, **FastAPI**, and **PostgreSQL / MySQL / SQLite** (via SQLAlchemy).

## Features Implemented

### Core Features
- **Authentication & User Isolation**: Sign up, log in with JWT bearer tokens, and manage only your own categories and expenses.
- **Custom Categories**: Create and delete personal categories with custom brand colors (plus quick-add chips for Food, Travel, Bills, Shopping).
- **Expense Tracking**: Add expenses with title/description, amount, category, date, and optional notes.
- **Newest-First Ledger & Total Spent**: View all expenses ordered newest first along with all-time and current-month spending totals.
- **Relational Schema**: Separate `users`, `categories`, and `expenses` tables linked via foreign keys.

### Bonus Features
- **Edit Expenses**: Update any expense's title, amount, category, date, or notes inline.
- **Filters & Search**: Filter by category and date range, or search by title/notes.
- **Spending Summary**: Visual breakdown of spending per category and per month.
- **Monthly Budget & Alerts**: Set a monthly spending budget with progress bar and warning banners at >= 80% and over-budget.
- **Pagination**: Server-side paginated expense list (`page` and `limit`).
- **CSV Export**: One-click CSV export of matching/filtered expenses.
- **One-Command Setup**: `docker-compose.yml` running PostgreSQL, FastAPI, and React together.
- **Automated Backend Tests**: `pytest` suite covering auth, CRUD, filtering, summary, export, and user isolation.

## Project Structure

```text
expense-tracker/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   ├── dashboard/
│   │   │   ├── expenses/
│   │   │   └── categories/
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   └── Dashboard.jsx
│   │   ├── context/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vite.config.js
│   └── package.json
├── backend/
│   ├── app/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── routers/
│   │   ├── dependencies/
│   │   └── main.py
│   ├── tests/
│   ├── requirements.txt
│   ├── .env.example
│   └── .env
├── docker-compose.yml
├── README.md
└── .gitignore
```

## Setup & Running

### Option 1: One-Command Setup with Docker Compose (PostgreSQL + Backend + Frontend)

```bash
docker compose up --build
```

- Frontend: `http://localhost:5173`
- Backend API & Swagger Docs: `http://127.0.0.1:8000/docs`
- PostgreSQL: `localhost:5432` (`expense_tracker`)

### Option 2: Run Manually

#### 1. Database (PostgreSQL, MySQL, or SQLite)

By default, `backend/.env` uses `sqlite:///./expense_tracker.db` so it runs locally without extra DB configuration.  
To use **PostgreSQL** or **MySQL**, update `DATABASE_URL` in `backend/.env` (examples in `backend/.env.example`):

```env
# PostgreSQL
DATABASE_URL=postgresql+psycopg2://postgres:your_password@localhost:5432/expense_tracker

# MySQL
DATABASE_URL=mysql+pymysql://root:your_password@localhost:3306/expense_tracker
```

#### 2. Backend (FastAPI)

```bash
cd backend
python -m venv env
# Windows PowerShell: .\env\Scripts\Activate.ps1
# macOS/Linux: source env/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Run backend tests:

```bash
pytest -v
```

#### 3. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser, register an account, and start tracking expenses.
