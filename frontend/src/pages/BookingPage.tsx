import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api/client.js';

export function BookingPage() {
  const [params] = useSearchParams();
  const doctorId = params.get('doctorId') ?? '';
  const [slots, setSlots] = useState<any[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/bookings/available?doctorId=${doctorId}`).then((res) => setSlots(res.data.slots));
  }, [doctorId]);

  async function handleBook(slotId: string) {
    setError('');
    try {
      await api.post('/bookings', { slotId });
      setSlots((prev) => prev.filter((s) => s.id !== slotId));
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError(axiosErr.response?.data?.message ?? 'Could not book that slot');
      const res = await api.get(`/bookings/available?doctorId=${doctorId}`);
      setSlots(res.data.slots);
    }
  }

  return (
    <div className="max-w-md mx-auto p-8">
      <h1 className="text-xl font-bold mb-4">Available Slots</h1>
      {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
      <div className="space-y-2">
        {slots.map((slot) => (
          <button key={slot.id} onClick={() => handleBook(slot.id)}
            className="w-full text-left border rounded px-4 py-2 hover:bg-slate-50">
            {new Date(slot.date).toLocaleDateString()} at {slot.startTime}
          </button>
        ))}
        {slots.length === 0 && <p className="text-slate-500 text-sm">No open slots.</p>}
      </div>
    </div>
  );
}