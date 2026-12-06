import { useEffect, useState } from 'react'
import { CalendarDays, Sparkles } from 'lucide-react'
import CategoryList from '../components/categories/CategoryList'
import SpendingSummary from '../components/dashboard/SpendingSummary'
import SummaryCards from '../components/dashboard/SummaryCards'
import ExpenseForm from '../components/expenses/ExpenseForm'
import ExpenseList from '../components/expenses/ExpenseList'
import Layout from '../components/layout/Layout'
import { useAuth } from '../context/AuthContext'
import { categoryService, expenseService } from '../services/api'
import { extractApiError } from '../utils/validators'

const INITIAL_FILTERS = {
  search: '',
  category_id: '',
  start_date: '',
  end_date: '',
}

export default function Dashboard() {
  const { user, updateBudget } = useAuth()
  const [categories, setCategories] = useState([])
  const [expensesData, setExpensesData] = useState({
    items: [],
    total: 0,
    page: 1,
    limit: 8,
    total_pages: 1,
    filtered_total_amount: 0,
  })
  const [summary, setSummary] = useState({
    total_spent: 0,
    current_month_spent: 0,
    monthly_budget: null,
    total_count: 0,
    by_category: [],
    by_month: [],
  })
  const [filters, setFilters] = useState(INITIAL_FILTERS)
  const [page, setPage] = useState(1)
  const [refreshTick, setRefreshTick] = useState(0)
  const [editingExpense, setEditingExpense] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function fetchDashboard() {
      const params = { page, limit: 8 }
      if (filters.search.trim()) params.search = filters.search.trim()
      if (filters.category_id !== '') params.category_id = Number(filters.category_id)
      if (filters.start_date) params.start_date = filters.start_date
      if (filters.end_date) params.end_date = filters.end_date

      try {
        const [expRes, catRes, sumRes] = await Promise.all([
          expenseService.list(params),
          categoryService.list(),
          expenseService.summary(),
        ])
        if (cancelled) return
        setExpensesData(expRes.data)
        setCategories(catRes.data)
        setSummary(sumRes.data)
      } catch {
        if (!cancelled) setError('Failed to load dashboard data. Please ensure the backend API is running.')
      }
    }

    fetchDashboard()
    return () => {
      cancelled = true
    }
  }, [filters, page, refreshTick])

  const triggerRefresh = () => setRefreshTick((tick) => tick + 1)

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }))
    setPage(1)
  }

  const handleClearFilters = () => {
    setFilters(INITIAL_FILTERS)
    setPage(1)
  }

  const handleSaveExpense = async (payload) => {
    try {
      setError('')
      if (editingExpense) {
        await expenseService.update(editingExpense.id, payload)
        setEditingExpense(null)
      } else {
        await expenseService.create(payload)
        setPage(1)
      }
      triggerRefresh()
    } catch (err) {
      setError(extractApiError(err, 'Failed to save expense'))
    }
  }

  const handleDeleteExpense = async (id) => {
    try {
      setError('')
      await expenseService.remove(id)
      if (editingExpense?.id === id) setEditingExpense(null)
      triggerRefresh()
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to delete expense')
    }
  }

  const handleCreateCategory = async (payload) => {
    try {
      setError('')
      await categoryService.create(payload)
      triggerRefresh()
    } catch (err) {
      setError(extractApiError(err, 'Failed to create category'))
    }
  }

  const handleDeleteCategory = async (id) => {
    try {
      setError('')
      await categoryService.remove(id)
      if (filters.category_id === String(id)) {
        setFilters((prev) => ({ ...prev, category_id: '' }))
      }
      triggerRefresh()
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to delete category')
    }
  }

  const handleUpdateBudget = async (monthlyBudget) => {
    try {
      setError('')
      await updateBudget(monthlyBudget)
      triggerRefresh()
    } catch (err) {
      setError(extractApiError(err, 'Failed to update monthly budget'))
    }
  }

  const handleExportCsv = async () => {
    try {
      setError('')
      const params = {}
      if (filters.search.trim()) params.search = filters.search.trim()
      if (filters.category_id !== '') params.category_id = Number(filters.category_id)
      if (filters.start_date) params.start_date = filters.start_date
      if (filters.end_date) params.end_date = filters.end_date

      const res = await expenseService.exportCsv(params)
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'expenses.csv')
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch {
      setError('Failed to export CSV')
    }
  }

  const currentMonthLabel = new Date().toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  return (
    <Layout>
      <section className="hero-banner">
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 className="hero-title">Welcome back, {user?.name || 'there'}</h1>
          <p className="hero-subtitle">
            Monitor your spending, manage categories, and stay ahead of your monthly budget.
          </p>
        </div>
        <div className="hero-badges">
          <span className="hero-pill">
            <CalendarDays size={15} />
            {currentMonthLabel}
          </span>
          <span className="hero-pill">
            <Sparkles size={15} />
            {summary.total_count} {summary.total_count === 1 ? 'Transaction' : 'Transactions'}
          </span>
        </div>
      </section>

      {error && <div className="error-text">{error}</div>}

      <SummaryCards
        summary={summary}
        categoriesCount={categories.length}
        onUpdateBudget={handleUpdateBudget}
      />

      <SpendingSummary summary={summary} />

      <div className="grid-main">
        <div style={{ display: 'grid', gap: '1.25rem' }}>
          <ExpenseForm
            key={editingExpense ? editingExpense.id : 'new'}
            categories={categories}
            editingExpense={editingExpense}
            onSubmit={handleSaveExpense}
            onCancelEdit={() => setEditingExpense(null)}
          />
          <CategoryList
            categories={categories}
            onCreate={handleCreateCategory}
            onDelete={handleDeleteCategory}
          />
        </div>

        <ExpenseList
          expensesData={expensesData}
          categories={categories}
          filters={filters}
          onFilterChange={handleFilterChange}
          onClearFilters={handleClearFilters}
          onPageChange={setPage}
          onEdit={setEditingExpense}
          onDelete={handleDeleteExpense}
          onExportCsv={handleExportCsv}
        />
      </div>
    </Layout>
  )
}
