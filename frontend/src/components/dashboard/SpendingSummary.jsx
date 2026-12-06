import { BarChart3, PieChart } from 'lucide-react'
import { formatCurrency, formatMonth } from '../../utils/formatters'

function buildDonutSegments(byCategory, totalSpent) {
  const radius = 62
  const circumference = 2 * Math.PI * radius
  let cumulative = 0

  return byCategory.map((item) => {
    const share = totalSpent > 0 ? item.total / totalSpent : 0
    const dash = share * circumference
    const offset = -cumulative
    cumulative += dash
    return {
      ...item,
      sharePct: Math.round(share * 100),
      dashArray: `${dash} ${circumference}`,
      dashOffset: offset,
    }
  })
}

export default function SpendingSummary({ summary }) {
  const byCategory = summary.by_category || []
  const byMonth = (summary.by_month || []).slice(-6)
  const totalSpent = Number(summary.total_spent || 0)
  const maxMonth = Math.max(...byMonth.map((item) => item.total), 1)
  const segments = buildDonutSegments(byCategory, totalSpent)

  return (
    <section className="grid-analytics">
      <div className="card">
        <h3 className="section-title">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className="kpi-icon" style={{ width: 30, height: 30 }}>
              <PieChart size={16} />
            </span>
            Spending by Category
          </span>
          {byCategory.length > 0 && (
            <span className="muted" style={{ fontWeight: 600 }}>
              {byCategory.length} active
            </span>
          )}
        </h3>

        {byCategory.length === 0 ? (
          <div className="donut-layout">
            <div className="donut-wrap">
              <svg width="164" height="164" viewBox="0 0 164 164" aria-hidden="true">
                <circle
                  cx="82"
                  cy="82"
                  r="62"
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="18"
                  strokeDasharray="8 6"
                />
              </svg>
              <div className="donut-center">
                <span className="donut-center-label">Total</span>
                <span className="donut-center-value tabular-nums">$0.00</span>
              </div>
            </div>
            <div>
              <p style={{ margin: '0 0 0.35rem', fontWeight: 600 }}>No category breakdown yet</p>
              <p className="muted" style={{ margin: 0 }}>
                Create a category and add an expense below to see your live color-coded donut chart.
              </p>
            </div>
          </div>
        ) : (
          <div className="donut-layout">
            <div className="donut-wrap">
              <svg width="164" height="164" viewBox="0 0 164 164" role="img" aria-label="Category spending donut chart">
                <circle cx="82" cy="82" r="62" fill="none" stroke="#f1f5f9" strokeWidth="18" />
                <g transform="rotate(-90 82 82)">
                  {segments.map((seg) => (
                    <circle
                      key={seg.category_id ?? 'uncategorized'}
                      cx="82"
                      cy="82"
                      r="62"
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="18"
                      strokeDasharray={seg.dashArray}
                      strokeDashoffset={seg.dashOffset}
                    />
                  ))}
                </g>
              </svg>
              <div className="donut-center">
                <span className="donut-center-label">Total</span>
                <span className="donut-center-value tabular-nums">{formatCurrency(totalSpent)}</span>
              </div>
            </div>

            <div className="bar-list">
              {segments.map((item) => (
                <div key={item.category_id ?? 'uncategorized'}>
                  <div className="bar-row-head">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600 }}>
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: '50%',
                          backgroundColor: item.color,
                          display: 'inline-block',
                        }}
                      />
                      {item.category_name}
                      <span className="muted">({item.sharePct}%)</span>
                    </span>
                    <strong className="tabular-nums">{formatCurrency(item.total)}</strong>
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${Math.max(item.sharePct, 4)}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <h3 className="section-title">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            <span
              className="kpi-icon"
              style={{ width: 30, height: 30, background: 'var(--accent-blue-soft)', color: 'var(--accent-blue)' }}
            >
              <BarChart3 size={16} />
            </span>
            Monthly Spending Trend
          </span>
          {byMonth.length > 0 && (
            <span className="muted" style={{ fontWeight: 600 }}>
              Last {byMonth.length} {byMonth.length === 1 ? 'month' : 'months'}
            </span>
          )}
        </h3>

        {byMonth.length === 0 ? (
          <div
            style={{
              height: 168,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px dashed var(--border-strong)',
              borderRadius: 12,
              background: '#f8fafc',
              padding: '1rem',
              textAlign: 'center',
            }}
          >
            <p style={{ margin: '0 0 0.25rem', fontWeight: 600 }}>No monthly trend yet</p>
            <p className="muted" style={{ margin: 0 }}>
              Monthly bar columns will appear automatically as you record expenses.
            </p>
          </div>
        ) : (
          <div>
            <div className="column-chart" role="img" aria-label="Monthly spending bar chart">
              {byMonth.map((item) => {
                const heightPct = Math.max(12, Math.round((item.total / maxMonth) * 100))
                return (
                  <div key={item.month} className="column-bar-item">
                    <span className="column-bar-value tabular-nums">{formatCurrency(item.total)}</span>
                    <div
                      className="column-bar-fill"
                      style={{ height: `${heightPct}%` }}
                      title={`${formatMonth(item.month)}: ${formatCurrency(item.total)} (${item.count} expenses)`}
                    />
                  </div>
                )
              })}
            </div>
            <div style={{ display: 'flex', gap: '0.85rem', padding: '0 0.5rem' }}>
              {byMonth.map((item) => (
                <div key={item.month} style={{ flex: 1, textAlign: 'center' }} className="column-bar-label">
                  {formatMonth(item.month)}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
