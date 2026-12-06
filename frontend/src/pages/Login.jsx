import { useState } from 'react'
import { CheckCircle2, Lock, Mail, Wallet } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { extractApiError, validateEmail } from '../utils/validators'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const nextErrors = {}
    const emailErr = validateEmail(email)
    if (emailErr) nextErrors.email = emailErr
    if (!password) nextErrors.password = 'Password is required'

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors)
      return
    }

    setFieldErrors({})
    setSubmitting(true)
    try {
      await login({ email: email.trim().toLowerCase(), password })
      navigate('/dashboard')
    } catch (err) {
      setError(extractApiError(err, 'Login failed. Please check your credentials.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-showcase">
        <div>
          <div className="auth-showcase-badge">
            <Wallet size={16} />
            <span>LedgerFlow Personal Finance</span>
          </div>
          <h1 style={{ fontSize: '2.25rem', lineHeight: 1.18, margin: '1.5rem 0 0.75rem' }}>
            Clarity over every dollar you spend.
          </h1>
          <p style={{ color: 'rgba(255, 255, 255, 0.8)', maxWidth: 420 }}>
            Track daily expenses, organize custom categories, monitor monthly budgets, and export clean CSV reports.
          </p>
          <ul className="auth-feature-list">
            <li>
              <CheckCircle2 size={18} color="#5eead4" />
              <span>Private, user-isolated expense ledger</span>
            </li>
            <li>
              <CheckCircle2 size={18} color="#5eead4" />
              <span>Real-time category &amp; monthly spending breakdowns</span>
            </li>
            <li>
              <CheckCircle2 size={18} color="#5eead4" />
              <span>Smart monthly budget tracking with alerts</span>
            </li>
          </ul>
        </div>
        <p style={{ fontSize: '0.82rem', color: 'rgba(255, 255, 255, 0.65)', margin: 0 }}>
          Built with FastAPI, React &amp; SQLAlchemy
        </p>
      </section>

      <section className="auth-panel">
        <div className="card auth-card">
          <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.5rem' }}>Welcome back</h2>
          <p className="muted" style={{ margin: '0 0 1.25rem' }}>
            Sign in to view and manage your expenses
          </p>

          {error && <div className="error-text">{error}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="login-email">Email</label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={16}
                  style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }}
                />
                <input
                  id="login-email"
                  type="email"
                  className={fieldErrors.email ? 'input-error' : ''}
                  style={{ paddingLeft: '2.2rem' }}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }))
                  }}
                  required
                />
              </div>
              {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={16}
                  style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#64748b' }}
                />
                <input
                  id="login-password"
                  type="password"
                  className={fieldErrors.password ? 'input-error' : ''}
                  style={{ paddingLeft: '2.2rem' }}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }))
                  }}
                  required
                />
              </div>
              {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '0.25rem' }}
              disabled={submitting}
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="muted" style={{ marginTop: '1.15rem', textAlign: 'center' }}>
            New to LedgerFlow? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </section>
    </div>
  )
}
