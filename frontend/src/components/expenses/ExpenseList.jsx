import { ChevronLeft, ChevronRight, Download, Pencil, Receipt, Search, Trash2, X } from 'lucide-react'
import { formatCurrency, formatDate } from '../../utils/formatters'

export default function ExpenseList({
  expensesData,
  categories,
  filters,
  onFilterChange,
  onClearFilters,
  onPageChange,
  onEdit,
  onDelete,
  onExportCsv,
}) {
  const categoryMap = Object.fromEntries(categories.map((cat) => [cat.id, cat]))
  const { items = [], total = 0, page = 1, total_pages: totalPages = 1, filtered_total_amount: filteredTotal = 0 } =
    expensesData

  const hasFilters = Boolean(
    filters.search || filters.category_id || filters.start_date || filters.end_date,
  )

  return (
    <div className="card">
      <div className="section-title" style={{ flexWrap: 'wrap' }}>
        <div>
          <span>Expense History</span>
          <div className="muted" style={{ fontWeight: 500, marginTop: '0.15rem' }}>
            {total} {total === 1 ? 'entry' : 'entries'} • Matching total:{' '}
            <strong className="tabular-nums" style={{ color: 'var(--brand-700)' }}>
              {formatCurrency(filteredTotal)}
            </strong>
          </div>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={onExportCsv}>
          <Download size={15} />
          Export CSV
        </button>
      </div>

      <div className="filter-bar">
        <div style={{ position: 'relative' }}>
          <Search
            size={15}
            style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }}
          />
          <input
            className="input"
            style={{ paddingLeft: '2rem' }}
            placeholder="Search title or notes..."
            value={filters.search}
            onChange={(e) => onFilterChange('search', e.target.value)}
            aria-label="Search expenses"
          />
        </div>

        <select
          className="input"
          value={filters.category_id}
          onChange={(e) => onFilterChange('category_id', e.target.value)}
          aria-label="Filter by category"
        >
          <option value="">All Categories</option>
          <option value="0">Uncategorized</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <input
          className="input"
          type="date"
          value={filters.start_date}
          onChange={(e) => onFilterChange('start_date', e.target.value)}
          aria-label="Filter start date"
          title="From date"
        />

        <input
          className="input"
          type="date"
          value={filters.end_date}
          onChange={(e) => onFilterChange('end_date', e.target.value)}
          aria-label="Filter end date"
          title="To date"
        />

        {hasFilters && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={onClearFilters}
            title="Clear filters"
          >
            <X size={14} />
            Clear
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Receipt size={22} />
          </div>
          <p style={{ margin: '0 0 0.25rem', fontWeight: 700, color: 'var(--ink-900)' }}>
            {hasFilters ? 'No matching expenses' : 'No expenses recorded yet'}
          </p>
          <p className="muted" style={{ margin: 0, maxWidth: 340 }}>
            {hasFilters
              ? 'Try clearing your search or adjusting the category and date filters.'
              : 'Use the Add Expense form on the left to log your first transaction.'}
          </p>
        </div>
      ) : (
        <div>
          {items.map((expense) => {
            const category = categoryMap[expense.category_id]
            const badgeColor = category ? category.color : '#64748b'
            return (
              <div key={expense.id} className="expense-item">
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600 }}>{expense.title}</span>
                    <span
                      className="category-badge"
                      style={{
                        backgroundColor: `${badgeColor}16`,
                        color: badgeColor,
                        borderColor: `${badgeColor}38`,
                      }}
                    >
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          backgroundColor: badgeColor,
                          display: 'inline-block',
                        }}
                      />
                      {category ? category.name : 'Uncategorized'}
                    </span>
                  </div>
                  <div className="muted" style={{ marginTop: '0.2rem' }}>
                    {formatDate(expense.date)}
                    {expense.notes ? ` — ${expense.notes}` : ''}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexShrink: 0 }}>
                  <span className="expense-amount-pill tabular-nums">
                    {formatCurrency(expense.amount)}
                  </span>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => onEdit(expense)}
                    aria-label={`Edit ${expense.title}`}
                    title="Edit expense"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => onDelete(expense.id)}
                    aria-label={`Delete ${expense.title}`}
                    title="Delete expense"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {total > 0 && (
        <div className="pagination-bar">
          <span className="muted">
            Page {page} of {totalPages}
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
            >
              <ChevronLeft size={14} />
              Previous
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
            >
              Next
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
