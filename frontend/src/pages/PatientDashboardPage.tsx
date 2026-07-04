import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { StatCard } from '../components/ui/StatCard.js';
import { api } from '../api/client.js';
import type { PatientDashboardData, BookingItem } from '../types/dashboard.types.ts';

export function PatientDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<PatientDashboardData | null>(null);

  useEffect(() => {
    api.get('/dashboard/patient').then((res) => setData(res.data));
  }, []);

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-1">
        Welcome back, {user?.firstName} 👋
      </h1>
      <p className="text-slate-500 text-sm mb-6">Here's your health summary</p>
      {data && (
        <>
          <div className="grid grid-cols-3 gap-4 mb-8">
            <StatCard label="Total Bookings" value={data.totalBookings} color="teal" />
            <StatCard label="Upcoming" value={data.upcomingCount} color="blue" />
            <StatCard label="Past Consultations" value={data.pastCount} color="purple" />
          </div>
          <div className="flex gap-3 mb-8">
            <Link to="/booking"
              className="bg-teal-700 text-white text-sm px-4 py-2 rounded">
              Book New Appointment
            </Link>
            <Link to="/symptom-check"
              className="border border-teal-700 text-teal-700 text-sm px-4 py-2 rounded">
              Check My Symptoms
            </Link>
          </div>
          <h2 className="font-semibold text-slate-700 mb-3">Upcoming Appointments</h2>
          {data.upcomingBookings.length === 0 ? (
            <p className="text-slate-500 text-sm">No upcoming appointments.</p>
          ) : (
            <div className="space-y-2">
              {data.upcomingBookings.map((b: BookingItem) => (
                <div key={b.id}
                  className="flex items-center justify-between border rounded px-4 py-3">
                  <div>
                    <p className="font-medium">
                      Dr. {b.doctor?.firstName} {b.doctor?.lastName}
                    </p>
                    <p className="text-slate-500">
                      {new Date(b.slot.date).toLocaleDateString()} at {b.slot.startTime}
                    </p>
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