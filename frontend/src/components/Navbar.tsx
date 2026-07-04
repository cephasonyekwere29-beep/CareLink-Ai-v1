// src/components/Navbar.tsx
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { NotificationBell } from './NotificationBell.js'

export function Navbar() {
  const { user, logout } = useAuth();
  return (
    <nav className="flex items-center justify-between px-8 py-4 bg-teal-700 text-white">
      <Link to="/" className="font-bold text-lg">CareLink AI</Link>
      <div className="flex items-center gap-4">
        {user ? (
          <>
            {user.role === 'PATIENT' && (
              <Link to="/patient-dashboard" className="text-sm">
                Dashboard
              </Link>
            )}

            {user.role === 'DOCTOR' && (
              <Link to="/doctor-dashboard" className="text-sm">
                Dashboard
              </Link>
            )}

            {user.role === 'ADMIN' && (
              <Link to="/admin-dashboard" className="text-sm">
                Dashboard
              </Link>
            )}
            <span className="text-sm">{user.firstName}</span>
            {user && <NotificationBell />}
            <button onClick={logout} className="bg-teal-900 px-3 py-1 rounded text-sm">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="text-sm">Login</Link>
            <Link to="/register" className="bg-white text-teal-700 px-3 py-1 rounded text-sm">
              Sign up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}