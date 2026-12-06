import { LogOut, Wallet } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const initials = user?.name
    ? user.name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'U'

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <span className="brand-mark">
          <Wallet size={18} />
        </span>
        <div>
          <span>LedgerFlow</span>
          <span className="navbar-subtitle">Personal Expense Tracker</span>
        </div>
      </div>
      {user && (
        <div className="navbar-actions">
          <div className="user-pill">
            <span className="user-avatar">{initials}</span>
            <span>{user.name}</span>
          </div>
          <button type="button" className="btn btn-nav-logout btn-sm" onClick={logout}>
            <LogOut size={15} />
            Logout
          </button>
        </div>
      )}
    </header>
  )
}
