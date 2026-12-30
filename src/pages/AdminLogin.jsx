import { useState } from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import { FiLock, FiLogIn } from 'react-icons/fi';
import { useData } from '../context/DataContext';
import Logo from '../components/Logo';

export default function AdminLogin() {
  const { login, isAuthenticated, authChecked, settings } = useData();
  const navigate = useNavigate();
  const location = useLocation();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Already logged in? Skip straight past the login form.
  if (authChecked && isAuthenticated) {
    const redirectTo = location.state?.from || '/admin';
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(password);
      navigate(location.state?.from || '/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Incorrect password.');
    }
    setBusy(false);
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-6">
          <Logo settings={settings} size={56} rounded="rounded-2xl" className="mb-3" />
          <div className="text-white font-bold text-lg text-center">{settings.businessName || 'Fun_Farmhouses'}</div>
          <div className="text-xs text-gray-500 uppercase tracking-wider mt-1">Admin Login</div>
        </div>

        <form onSubmit={handleSubmit} className="bg-surface-card border border-surface-border rounded-2xl p-6 shadow-card">
          {error && (
            <div className="bg-red-950/60 border border-red-800 text-red-300 text-sm rounded-xl px-4 py-3 mb-4">
              {error}
            </div>
          )}
          <label htmlFor="admin-password" className="text-xs font-medium text-gray-300 mb-1.5 flex items-center gap-1.5">
            <FiLock size={12} /> Admin Password
          </label>
          <input
            id="admin-password" autoComplete="current-password" type="password"
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-surface border border-surface-border rounded-lg px-3 py-2.5 text-sm text-gray-100 outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 mb-4"
            placeholder="Enter password"
            required
          />
          <button
            type="submit"
            disabled={busy || !password}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-semibold"
          >
            <FiLogIn size={15} /> {busy ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-xs text-gray-400 mt-5">
          This area is for Fun_Farmhouses staff only.
        </p>
      </div>
    </div>
  );
}
