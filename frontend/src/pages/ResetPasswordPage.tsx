import { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import * as authApi from '../api/auth.api.js';
import { Input } from '../components/ui/Input.js';
import { getErrorMessage } from '../utils/errors.js';

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const token = params.get('token') ?? '';
    setError('');
    try {
      await authApi.resetPasswordRequest(token, newPassword);
      navigate('/login');
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-slate-50 p-4">
      <form onSubmit={handleSubmit} className="bg-white shadow rounded-lg p-8 w-full max-w-sm">
        <h3 className="text-xl font-bold text-slate-800 mb-4">Choose a new password</h3>
        <Input label="New password" type="password" value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)} required />
        {error && <p className="text-red-600 text-sm mb-4">{error}</p>}
        <button type="submit"
          className="w-full bg-teal-700 text-white rounded py-2 text-sm font-medium">
          Update password
        </button>
        <p className="text-sm text-center mt-4">
          <Link to="/login" className="text-teal-700">Back to login</Link>
        </p>
      </form>
    </div>
  );
}