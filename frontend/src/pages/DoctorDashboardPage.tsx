import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { StatCard } from '../components/ui/StatCard.js';
import { api } from '../api/client.js';
import type { DoctorDashboardData, BookingItem } from '../types/dashboard.types.ts';


export function DoctorDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DoctorDashboardData | null>(null);
  useEffect(() => {
    api.get('/dashboard/doctor').then((res) => setData(res.data));
  }, []);

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-1">
        Good day, Dr. {user?.lastName} 👋
      </h1>
      <p className="text-slate-500 text-sm mb-6">
        {new Date().toLocaleDateString('en-NG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
      </p>
      {data && (
        <>
          <div className="grid grid-cols-3 gap-4 mb-8">
            <StatCard label="Today's Appointments" value={data.todayCount} color="teal" />
            <StatCard label="Total Patients Seen" value={data.totalPatientsSeen} color="blue" />
            <StatCard label="Upcoming Pending" value={data.pendingCount} color="purple" />
          </div>
          <div className="mb-8">
            <Link to="/availability"
              className="bg-teal-700 text-white text-sm px-4 py-2 rounded">
              Set / Update My Availability
            </Link>
          </div>
          <h2 className="font-semibold text-slate-700 mb-3">Today's Schedule</h2>
          {data.todayBookings.length === 0 ? (
            <p className="text-slate-500 text-sm">No appointments today.</p>
          ) : (
            <div className="space-y-2">
              {data.todayBookings.map((b: BookingItem) => (
                <div key={b.id}
                  className="flex items-center justify-between border rounded px-4 py-3">
                  <div>
                    <p className="font-medium">
                      {b.patient?.firstName} {b.patient?.lastName}
                    </p>
                    <p className="text-slate-500">{b.slot.startTime}</p>
                  </div>
                  <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded">
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}