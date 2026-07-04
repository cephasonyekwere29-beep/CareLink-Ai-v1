// src/components/ui/Input.tsx
import type { InputHTMLAttributes } from 'react';

export function Input({ label, error, ...rest }: InputHTMLAttributes<HTMLInputElement> & {
  label: string; error?: string;
}) {
  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <input
        {...rest}
        className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
      />
      {error && <p className="text-red-600 text-xs mt-1">{error}</p>}
    </div>
  );
}