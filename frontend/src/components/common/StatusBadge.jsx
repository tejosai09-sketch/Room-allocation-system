const VARIANT_STYLES = {
  available: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  full: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  released: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  student: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  warden: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  admin: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  restricted: 'bg-amber-50 text-amber-700 ring-amber-600/20',
};

const DOT_STYLES = {
  available: 'bg-emerald-500',
  full: 'bg-rose-500',
  active: 'bg-emerald-500',
  released: 'bg-slate-400',
  student: 'bg-sky-500',
  warden: 'bg-indigo-500',
  admin: 'bg-violet-500',
  restricted: 'bg-amber-500',
};

export default function StatusBadge({ status, label, showDot = true, className = '' }) {
  const key = String(status || '').toLowerCase();
  const styles = VARIANT_STYLES[key] || 'bg-slate-100 text-slate-700 ring-slate-500/20';
  const dotStyle = DOT_STYLES[key] || 'bg-slate-400';
  const displayLabel = label || (key ? key.charAt(0).toUpperCase() + key.slice(1) : 'Unknown');

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap ${styles} ${className}`}
    >
      {showDot && <span className={`h-1.5 w-1.5 rounded-full ${dotStyle}`} aria-hidden="true" />}
      {displayLabel}
    </span>
  );
}
