// src/pages/DashboardPage.tsx
import { useAuth } from '../hooks/useAuth.js';

export function DashboardPage() {
  const { user } = useAuth();
  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-2">
        Welcome, {user?.firstName}!
      </h1>
      <p className="text-slate-600">
        You're logged in as a <span className="font-medium">{user?.role}</span>.
      </p>
      <div className="bg-white shadow rounded-lg p-6 mt-8">
        <p className="text-sm text-slate-500">
          Role-specific dashboards (Patient / Doctor / Admin) arrive next sprint.
          For now, this page proves the whole login flow works end-to-end.
        </p>
      </div>
    </div>
  );
}