import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { Input } from '../components/ui/Input.js';
import { getErrorMessage } from '../utils/errors.js';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const user = await login(email, password);
      const redirectMap: Record<string, string> = {
        PATIENT: '/patient-dashboard',
        DOCTOR: '/doctor-dashboard',
        ADMIN: '/admin-dashboard',
      };
      navigate(redirectMap[user.role] ?? '/login');
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-slate-50 p-4">
      <form onSubmit={handleSubmit} className="bg-white shadow rounded-lg p-8 w-full max-w-sm">
        <h3 className="text-xl font-bold text-slate-800 mb-8">Log in to CareLink AI</h3>
        <Input label="Email" type="email" value={email}
          onChange={(e) => setEmail(e.target.value)} required />
        <Input label="Password" type="password" value={password}
          onChange={(e) => setPassword(e.target.value)} required />
        {error && <p className="text-red-600 text-sm mb-4">{error}</p>}
        <button type="submit" disabled={isSubmitting}
          className="w-full bg-teal-700 text-white rounded py-2 text-sm font-medium disabled:opacity-50">
          {isSubmitting ? 'Logging in...' : 'Log in'}
        </button>
        <div className="text-sm text-center mt-4 space-y-1">
          <p><Link to="/forgot-password" className="text-teal-700">Forgot password?</Link></p>
          <p>No account? <Link to="/register" className="text-teal-700">Sign up</Link></p>
        </div>
      </form>
    </div>
  );
}