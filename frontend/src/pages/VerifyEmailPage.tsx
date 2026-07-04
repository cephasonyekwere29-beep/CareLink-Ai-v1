// src/pages/VerifyEmailPage.tsx
import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import * as authApi from '../api/auth.api.js';

export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  async function handleVerify() {
    setStatus('loading');
    const token = params.get('token') ?? '';
    try {
      await authApi.verifyEmailRequest(token);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-slate-50 p-4">
      <div className="bg-white shadow rounded-lg p-8 w-full max-w-sm text-center">
        {status === 'idle' && (
          <>
            <h3 className="text-xl font-bold text-slate-800 mb-4">Confirm your email</h3>
            <button onClick={handleVerify} className="w-full bg-teal-700 text-white rounded py-2 text-sm font-medium">
              Verify my email
            </button>
          </>
        )}
        {status === 'loading' && <p className="text-slate-500">Verifying...</p>}
        {status === 'success' && (
          <>
            <h3 className="text-xl font-bold text-teal-700 mb-2">Email verified!</h3>
            <p className="text-slate-600 text-sm">
              Your account is active. <Link to="/login" className="text-teal-700">Log in</Link>
            </p>
          </>
        )}
        {status === 'error' && (
          <>
            <h3 className="text-xl font-bold text-red-600 mb-2">Link invalid or expired</h3>
            <p className="text-slate-600 text-sm">
              That link is invalid or expired. Please register again or contact support.
            </p>
          </>
        )}
      </div>
    </div>
  );
}