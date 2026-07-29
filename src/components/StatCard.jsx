export default function StatCard({ icon: Icon, label, value, accent = 'emerald' }) {
  const accentMap = {
    emerald: 'bg-emerald-500/15 text-emerald-400',
    amber: 'bg-amber-500/15 text-amber-400',
    sky: 'bg-sky-500/15 text-sky-400',
    rose: 'bg-rose-500/15 text-rose-400'
  };

  return (
    <div className="bg-surface-card border border-surface-border rounded-2xl p-5 shadow-card">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${accentMap[accent]}`}>
        <Icon size={18} />
      </div>
      <div className="text-2xl font-bold text-white leading-tight break-words">{value}</div>
      <div className="text-xs text-gray-400 mt-1">{label}</div>
    </div>
  );
}
