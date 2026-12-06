# LedgerFlow — Personal Expense Tracker

Full-stack personal expense tracker built with **React (Vite)**, **FastAPI**, and **PostgreSQL / MySQL / SQLite** (via SQLAlchemy).

## Screenshots

### Dashboard Overview & Analytics
![Dashboard Overview and Charts](Docs/Expenses%20chart.png)

### Expense Form, Categories & History
![Add Expense, Categories, and Expense History](Docs/Expenses%20History.png)

## Features Implemented

### Core Features
- **Authentication & User Isolation**: Sign up, log in with JWT bearer tokens, and manage only your own categories and expenses.
- **Custom Categories**: Create and delete personal categories with custom brand colors (plus quick-add chips for Food, Travel, Bills, Shopping).
- **Expense Tracking**: Add expenses with title/description, amount, category, date, and optional notes.
- **Newest-First Ledger & Total Spent**: View all expenses ordered newest first along with all-time and current-month spending totals.
- **Relational Schema**: Separate `users`, `categories`, and `expenses` tables linked via foreign keys.

### Bonus Features Attempted
- **Edit Expenses**: Update any expense's title, amount, category, date, or notes inline.
- **Filters & Search**: Filter by category and date range, or search by title/notes.
- **Spending Summary**: Visual SVG donut chart (per category) and bar chart (per month).
- **Monthly Budget & Alerts**: Set a monthly spending budget with progress bar and warning banners at `>= 80%` and over-budget.
- **Pagination**: Server-side paginated expense list (`page` and `limit`).
- **CSV Export**: One-click CSV export of matching/filtered expenses.
- **One-Command Setup**: `docker-compose.yml` running PostgreSQL, FastAPI, and React together.
- **Automated Backend Tests**: `pytest` suite covering auth, CRUD, filtering, summary, export, user isolation, and input validation.

## Assumptions
- **Database**: Relational tables (`users`, `categories`, `expenses`) are created automatically on startup via SQLAlchemy `Base.metadata.create_all`. PostgreSQL is used in `docker-compose.yml` and supported alongside MySQL (`pymysql`) and local SQLite via `DATABASE_URL`.
- **Currency**: Monetary amounts are formatted in `USD` (`$`) and validated to at most 2 decimal places.
- **Password Policy**: Registration enforces at least 8 characters including uppercase, lowercase, numeric, and special characters.
- **Deleting a Category**: Deleting a category preserves linked expenses by clearing their `category_id` (`null` / Uncategorized).

## Project Structure

```text
expense-tracker/
├── Docs/
│   ├── Expenses chart.png
│   └── Expenses History.png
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
│   ├── Dockerfile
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
│   ├── Dockerfile
│   ├── requirements.txt
│   └── .env.example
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

#### 1. Configure Environment & Database (PostgreSQL, MySQL, or SQLite)

Copy `backend/.env.example` to `backend/.env`:

```bash
# Windows PowerShell
Copy-Item backend\.env.example backend\.env

# macOS / Linux
cp backend/.env.example backend/.env
```

Update `DATABASE_URL` in `backend/.env` to connect to your PostgreSQL or MySQL database (or keep the default SQLite URL for quick testing):

```env
# PostgreSQL (psycopg v3 or psycopg2)
DATABASE_URL=postgresql+psycopg://postgres:your_password@localhost:5432/expense_tracker
# DATABASE_URL=postgresql+psycopg2://postgres:your_password@localhost:5432/expense_tracker

# MySQL
# DATABASE_URL=mysql+pymysql://root:your_password@localhost:3306/expense_tracker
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

Open `http://localhost:5173` in your browser, create an account on `/register`, and start tracking expenses.
