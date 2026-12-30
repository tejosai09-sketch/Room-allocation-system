import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...', fullHeight = false, className = '' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-2.5 text-slate-500 ${
        fullHeight ? 'min-h-[320px]' : 'py-10'
      } ${className}`}
    >
      <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
      {label && <span className="text-sm font-medium">{label}</span>}
    </div>
  );
}
