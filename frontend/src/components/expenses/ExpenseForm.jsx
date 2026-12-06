import { useState } from 'react'
import { PlusCircle, Save, X } from 'lucide-react'
import { validateExpenseFields } from '../../utils/validators'

export default function ExpenseForm({ categories, editingExpense, onSubmit, onCancelEdit }) {
  const [title, setTitle] = useState(editingExpense?.title || '')
  const [amount, setAmount] = useState(
    editingExpense?.amount !== undefined ? String(editingExpense.amount) : '',
  )
  const [date, setDate] = useState(
    editingExpense?.date || new Date().toISOString().slice(0, 10),
  )
  const [categoryId, setCategoryId] = useState(
    editingExpense?.category_id ? String(editingExpense.category_id) : '',
  )
  const [notes, setNotes] = useState(editingExpense?.notes || '')
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    const errors = validateExpenseFields({ title, amount, date })
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setFieldErrors({})
    setSubmitting(true)
    try {
      await onSubmit({
        title: title.trim(),
        amount: Number(amount),
        date,
        category_id: categoryId ? Number(categoryId) : null,
        notes: notes.trim() || null,
      })

      if (!editingExpense) {
        setTitle('')
        setAmount('')
        setNotes('')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <h3 className="section-title">
        <span>{editingExpense ? 'Edit Expense' : 'Add Expense'}</span>
        {editingExpense && (
          <button type="button" className="btn btn-outline btn-sm" onClick={onCancelEdit}>
            <X size={14} />
            Cancel
          </button>
        )}
      </h3>

      <div className="form-group">
        <label htmlFor="expense-title">Title / Description</label>
        <input
          id="expense-title"
          className={fieldErrors.title ? 'input-error' : ''}
          value={title}
          onChange={(e) => {
            setTitle(e.target.value)
            if (fieldErrors.title) setFieldErrors((prev) => ({ ...prev, title: '' }))
          }}
          placeholder="e.g. Grocery Store"
          required
        />
        {fieldErrors.title && <span className="field-error">{fieldErrors.title}</span>}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="expense-amount">Amount ($)</label>
          <input
            id="expense-amount"
            type="number"
            step="0.01"
            min="0.01"
            className={fieldErrors.amount ? 'input-error' : ''}
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value)
              if (fieldErrors.amount) setFieldErrors((prev) => ({ ...prev, amount: '' }))
            }}
            placeholder="25.00"
            required
          />
          {fieldErrors.amount && <span className="field-error">{fieldErrors.amount}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="expense-date">Date</label>
          <input
            id="expense-date"
            type="date"
            className={fieldErrors.date ? 'input-error' : ''}
            value={date}
            onChange={(e) => {
              setDate(e.target.value)
              if (fieldErrors.date) setFieldErrors((prev) => ({ ...prev, date: '' }))
            }}
            required
          />
          {fieldErrors.date && <span className="field-error">{fieldErrors.date}</span>}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="expense-category">Category</label>
        <select
          id="expense-category"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <option value="">Uncategorized</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="expense-notes">Notes (optional)</label>
        <input
          id="expense-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add details for search"
        />
      </div>

      <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
        {editingExpense ? <Save size={16} /> : <PlusCircle size={16} />}
        {submitting ? 'Saving...' : editingExpense ? 'Update Expense' : 'Add Expense'}
      </button>
    </form>
  )
}
