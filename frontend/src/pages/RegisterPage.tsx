import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { Input } from '../components/ui/Input.js';
import { getErrorMessage } from '../utils/errors.js';

export function RegisterPage() {
  const { register } = useAuth();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('PATIENT');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ✅ Function → (value: string) => void
  const update = (fn: (value: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) =>
    fn(e.target.value);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await register({ firstName, lastName, email, password, role });
      setDone(true);
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-slate-50 p-4">
        <div className="bg-white shadow rounded-lg p-8 w-full max-w-sm text-center">
          <h3 className="text-xl font-bold text-slate-800 mb-4">Check your inbox</h3>
          <p className="text-slate-600 text-sm">
            We sent a verification link to <strong>{email}</strong>. Click it to activate your account.
          </p>
          <Link to="/login" className="text-teal-700 text-sm mt-4 inline-block">Back to login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-slate-50 p-4">
      <form onSubmit={handleSubmit} className="bg-white shadow rounded-lg p-8 w-full max-w-md">
        <h3 className="text-xl font-bold text-slate-800 mb-8">Create your account</h3>
        <div className="grid grid-cols-2 gap-4">
          <Input label="First name" value={firstName} onChange={update(setFirstName)} required />
          <Input label="Last name" value={lastName} onChange={update(setLastName)} required />
        </div>
        <Input label="Email" type="email" value={email} onChange={update(setEmail)} required />
        <Input label="Password" type="password" value={password} onChange={update(setPassword)} required />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="w-full border border-slate-300 rounded px-3 py-2 text-sm mb-4"
        >
          <option value="PATIENT">Patient</option>
          <option value="DOCTOR">Doctor</option>
        </select>
        {error && <p className="text-red-600 text-sm mb-4">{error}</p>}
        <button type="submit" disabled={isSubmitting}
          className="w-full bg-teal-700 text-white rounded py-2 text-sm font-medium disabled:opacity-50">
          {isSubmitting ? 'Creating...' : 'Sign up'}
        </button>
        <p className="text-sm text-center mt-4">
          Already have an account? <Link to="/login" className="text-teal-700">Log in</Link>
        </p>
      </form>
    </div>
  );
}