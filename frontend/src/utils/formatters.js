export function formatCurrency(amount, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(Number(amount) || 0)
}

export function formatDate(dateString) {
  if (!dateString) return ''
  const [year, month, day] = String(dateString).split('-').map(Number)
  const parsed = year && month && day ? new Date(year, month - 1, day) : new Date(dateString)
  if (Number.isNaN(parsed.getTime())) return dateString
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formatMonth(monthKey) {
  if (!monthKey || !monthKey.includes('-')) return monthKey
  const [year, month] = monthKey.split('-').map(Number)
  const parsed = new Date(year, month - 1, 1)
  if (Number.isNaN(parsed.getTime())) return monthKey
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
  })
}
