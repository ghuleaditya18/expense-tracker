import { useState } from 'react'
import { AlertTriangle, Calendar, DollarSign, Layers, Receipt, Target } from 'lucide-react'
import { formatCurrency } from '../../utils/formatters'
import { validateBudgetValue } from '../../utils/validators'

export default function SummaryCards({ summary, categoriesCount, onUpdateBudget }) {
  const [editingBudget, setEditingBudget] = useState(false)
  const [budgetInput, setBudgetInput] = useState(
    summary.monthly_budget ? String(summary.monthly_budget) : '',
  )
  const [budgetError, setBudgetError] = useState('')

  const budget = summary.monthly_budget
  const monthSpent = summary.current_month_spent || 0
  const budgetPct = budget ? Math.min(100, Math.round((monthSpent / budget) * 100)) : 0
  const isOverBudget = Boolean(budget && monthSpent > budget)
  const isNearBudget = Boolean(budget && !isOverBudget && monthSpent >= budget * 0.8)

  const handleSaveBudget = async (e) => {
    e.preventDefault()
    const err = validateBudgetValue(budgetInput)
    if (err) {
      setBudgetError(err)
      return
    }
    setBudgetError('')
    const parsed = budgetInput.trim() ? Number(budgetInput) : null
    await onUpdateBudget(parsed)
    setEditingBudget(false)
  }

  return (
    <>
      {isOverBudget && (
        <div className="alert-banner alert-danger" role="alert">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <AlertTriangle size={18} />
            <span>
              Monthly budget exceeded by {formatCurrency(monthSpent - budget)} ({formatCurrency(monthSpent)} of {formatCurrency(budget)}).
            </span>
          </div>
        </div>
      )}

      {isNearBudget && (
        <div className="alert-banner alert-warning" role="status">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <AlertTriangle size={18} />
            <span>
              You have used {budgetPct}% of your monthly budget ({formatCurrency(monthSpent)} of {formatCurrency(budget)}).
            </span>
          </div>
        </div>
      )}

      <section className="grid-kpi">
        <div className="card kpi-card kpi-card-emerald">
          <div className="kpi-header">
            <span>Total Spent (All Time)</span>
            <span className="kpi-icon">
              <DollarSign size={17} />
            </span>
          </div>
          <div className="kpi-value tabular-nums">{formatCurrency(summary.total_spent)}</div>
          <div className="muted">Across all recorded expenses</div>
        </div>

        <div className="card kpi-card kpi-card-blue">
          <div className="kpi-header">
            <span>This Month</span>
            <span className="kpi-icon">
              <Calendar size={17} />
            </span>
          </div>
          <div className="kpi-value tabular-nums">{formatCurrency(monthSpent)}</div>
          <div className="muted">
            {budget ? `${budgetPct}% of ${formatCurrency(budget)} budget` : 'No monthly budget set'}
          </div>
          {budget && (
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${budgetPct}%`,
                  backgroundColor: isOverBudget
                    ? '#dc2626'
                    : isNearBudget
                      ? '#d97706'
                      : '#2563eb',
                }}
              />
            </div>
          )}
        </div>

        <div className="card kpi-card kpi-card-violet">
          <div className="kpi-header">
            <span>Monthly Budget</span>
            <span className="kpi-icon">
              <Target size={17} />
            </span>
          </div>
          {editingBudget ? (
            <form onSubmit={handleSaveBudget} style={{ marginTop: '0.55rem' }} noValidate>
              <div style={{ display: 'flex', gap: '0.45rem' }}>
                <input
                  className={`input ${budgetError ? 'input-error' : ''}`}
                  type="number"
                  step="0.01"
                  min="1"
                  value={budgetInput}
                  onChange={(e) => {
                    setBudgetInput(e.target.value)
                    if (budgetError) setBudgetError('')
                  }}
                  placeholder="e.g. 1500"
                  aria-label="Monthly budget amount"
                />
                <button type="submit" className="btn btn-primary btn-sm">
                  Save
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setBudgetError('')
                    setEditingBudget(false)
                  }}
                >
                  Cancel
                </button>
              </div>
              {budgetError && <div className="field-error">{budgetError}</div>}
            </form>
          ) : (
            <>
              <div className="kpi-value tabular-nums">
                {budget ? formatCurrency(budget) : 'Not Set'}
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setBudgetInput(budget ? String(budget) : '')
                  setEditingBudget(true)
                }}
              >
                {budget ? 'Update Budget' : 'Set Budget'}
              </button>
            </>
          )}
        </div>

        <div className="card kpi-card kpi-card-amber">
          <div className="kpi-header">
            <span>Activity</span>
            <span className="kpi-icon">
              <Receipt size={17} />
            </span>
          </div>
          <div className="kpi-value tabular-nums">{summary.total_count}</div>
          <div className="muted" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Layers size={14} />
            <span>{categoriesCount} categories configured</span>
          </div>
        </div>
      </section>
    </>
  )
}
