import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { validateCategoryName } from '../../utils/validators'

const BRAND_SWATCHES = ['#0d9488', '#2563eb', '#7c3aed', '#d97706', '#e11d48', '#059669']
const SUGGESTED_CATEGORIES = [
  { name: 'Food', color: '#0d9488' },
  { name: 'Travel', color: '#2563eb' },
  { name: 'Bills', color: '#d97706' },
  { name: 'Shopping', color: '#7c3aed' },
]

export default function CategoryList({ categories, onCreate, onDelete }) {
  const [name, setName] = useState('')
  const [color, setColor] = useState(BRAND_SWATCHES[0])
  const [nameError, setNameError] = useState('')

  const existingNames = new Set(categories.map((c) => c.name.toLowerCase()))
  const missingSuggestions = SUGGESTED_CATEGORIES.filter(
    (item) => !existingNames.has(item.name.toLowerCase()),
  )

  const handleSubmit = async (e) => {
    e.preventDefault()
    const err = validateCategoryName(name)
    if (err) {
      setNameError(err)
      return
    }
    setNameError('')
    await onCreate({ name: name.trim(), color })
    setName('')
  }

  return (
    <div className="card">
      <h3 className="section-title">
        <span>Categories</span>
        <span className="muted" style={{ fontWeight: 600 }}>
          {categories.length} total
        </span>
      </h3>

      {missingSuggestions.length > 0 && (
        <div className="chip-row">
          {missingSuggestions.map((item) => (
            <button
              key={item.name}
              type="button"
              className="chip-btn"
              style={{
                backgroundColor: `${item.color}14`,
                color: item.color,
                border: `1px dashed ${item.color}66`,
              }}
              onClick={() => onCreate(item)}
            >
              + {item.name}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ marginBottom: '0.9rem' }} noValidate>
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.35rem' }}>
          <input
            className={`input ${nameError ? 'input-error' : ''}`}
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              if (nameError) setNameError('')
            }}
            placeholder="Custom category name"
            required
          />
          <button type="submit" className="btn btn-primary btn-sm">
            <Plus size={15} />
            Add
          </button>
        </div>
        {nameError && <div className="field-error" style={{ marginBottom: '0.45rem' }}>{nameError}</div>}

        <div className="swatch-row" style={{ marginTop: '0.6rem' }}>
          {BRAND_SWATCHES.map((swatch) => (
            <button
              key={swatch}
              type="button"
              className={`swatch-dot ${color === swatch ? 'active' : ''}`}
              style={{ backgroundColor: swatch }}
              onClick={() => setColor(swatch)}
              aria-label={`Select color ${swatch}`}
            />
          ))}
          <input
            type="color"
            className="color-picker-circle"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            aria-label="Custom category color"
            title="Pick custom color"
          />
        </div>
      </form>

      {categories.length === 0 ? (
        <p className="muted">No categories yet. Click a colorful chip above or add your own.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.55rem' }}>
          {categories.map((category) => (
            <li
              key={category.id}
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <span
                className="category-badge"
                style={{
                  backgroundColor: `${category.color}16`,
                  color: category.color,
                  borderColor: `${category.color}38`,
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: category.color,
                    display: 'inline-block',
                  }}
                />
                {category.name}
              </span>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => onDelete(category.id)}
                aria-label={`Delete ${category.name}`}
              >
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
