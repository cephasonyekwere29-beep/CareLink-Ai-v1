// src/pages/ForgotPasswordPage.tsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import * as authApi from '../api/auth.api.js';
import { Input } from '../components/ui/Input.js';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await authApi.forgotPasswordRequest(email); // backend always says 'sent', even if email is unknown
    setSent(true);
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-slate-50 p-4">
      <div className="bg-white shadow rounded-lg p-8 w-full max-w-sm">
        <h3 className="text-xl font-bold text-slate-800 mb-2">Reset your password</h3>
        {sent ? (
          <p className="text-slate-600 text-sm">
            If that email exists, a reset link is on its way. Check your inbox.
          </p>
        ) : (
          <form onSubmit={handleSubmit}>
            <Input label="Email" type="email" value={email}
              onChange={(e) => setEmail(e.target.value)} required />
            <button type="submit"
              className="w-full bg-teal-700 text-white rounded py-2 text-sm font-medium">
              Send reset link
            </button>
          </form>
        )}
        <p className="text-sm text-center mt-4">
          <Link to="/login" className="text-teal-700">Back to login</Link>
        </p>
      </div>
    </div>
  );
}