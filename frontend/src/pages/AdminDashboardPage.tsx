import { useEffect, useState } from 'react';
import { StatCard } from '../components/ui/StatCard.js';
import { api } from '../api/client.js';
import type { AdminDashboardData, RecentUser } from '../types/dashboard.types.js';

export function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null);

  useEffect(() => {
    api.get('/dashboard/admin').then((res) => setData(res.data));
  }, []);

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-1">Admin Overview</h1>
      <p className="text-slate-500 text-sm mb-6">Platform-wide summary</p>
      {data && (
        <>
          <div className="grid grid-cols-3 gap-4 mb-8">
            <StatCard label="Total Doctors" value={data.totalDoctors} color="teal" />
            <StatCard label="Total Patients" value={data.totalPatients} color="blue" />
            <StatCard label="Bookings Today" value={data.totalBookingsToday} color="purple" />
          </div>
          <h2 className="font-semibold text-slate-700 mb-3">Recent Registrations</h2>
          <div className="border rounded overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="text-left px-4 py-2">Name</th>
                  <th className="text-left px-4 py-2">Role</th>
                  <th className="text-left px-4 py-2">Joined</th>
                </tr>
              </thead>
              <tbody>
                {data.recentUsers.map((u: RecentUser) => (
                  <tr key={u.id} className="border-t">
                    <td className="px-4 py-2">{u.firstName} {u.lastName}</td>
                    <td className="px-4 py-2">
                      <span className="text-xs bg-slate-100 px-2 py-1 rounded">{u.role}</span>
                    </td>
                    <td className="px-4 py-2 text-slate-500">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}