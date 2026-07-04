interface StatCardProps {
  label: string;
  value: number | string;
  color?: 'teal' | 'blue' | 'purple' | 'orange';
}

const colorMap = {
  teal: 'bg-teal-50 border-teal-200 text-teal-700',
  blue: 'bg-blue-50 border-blue-200 text-blue-700',
  purple: 'bg-purple-50 border-purple-200 text-purple-700',
  orange: 'bg-orange-50 border-orange-200 text-orange-700',
};

export function StatCard({ label, value, color = 'teal' }: StatCardProps) {
  return (
    <div className={`rounded-lg border p-5 ${colorMap[color]}`}>
      <p className="text-sm font-medium opacity-70">{label}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
    </div>
  );
}