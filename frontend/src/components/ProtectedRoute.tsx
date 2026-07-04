// src/components/ProtectedRoute.tsx
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

export function ProtectedRoute() {
  const { user, isLoading } = useAuth();
  if (isLoading) return <p className="p-8 text-center text-slate-500">Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  return <Outlet />;
}