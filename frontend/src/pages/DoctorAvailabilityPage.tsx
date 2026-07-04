import { useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { api } from '../api/client.js';

const TIME_OPTIONS = ['09:00','09:30','10:00','10:30','11:00','11:30','14:00','14:30'];

export function DoctorAvailabilityPage() {
  const [date, setDate] = useState<Date | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [message, setMessage] = useState('');

  function toggle(time: string) {
    setSelected((prev) =>
      prev.includes(time) ? prev.filter((t) => t !== time) : [...prev, time]
    );
  }

  async function handleSubmit() {
    if (!date || selected.length === 0) return;
    await api.post('/bookings/availability', {
      date: date.toISOString().split('T')[0],
      startTimes: selected,
    });
    setMessage('Availability saved!');
    setSelected([]);
  }

  return (
    <div className="max-w-md mx-auto p-8">
      <h1 className="text-xl font-bold mb-4">Set Your Availability</h1>
      <DatePicker selected={date} onChange={setDate} minDate={new Date()}
        className="border rounded px-3 py-2 w-full mb-4" placeholderText="Select a date" />
      <div className="grid grid-cols-3 gap-2 mb-4">
        {TIME_OPTIONS.map((t) => (
          <button key={t} onClick={() => toggle(t)}
            className={`text-sm py-2 rounded border ${
              selected.includes(t) ? 'bg-teal-700 text-white' : 'bg-white'
            }`}>
            {t}
          </button>
        ))}
      </div>
      <button onClick={handleSubmit} className="w-full bg-teal-700 text-white rounded py-2">
        Save Availability
      </button>
      {message && <p className="text-green-600 text-sm mt-3">{message}</p>}
    </div>
  );
}