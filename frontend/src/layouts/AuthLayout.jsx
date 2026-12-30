import { Building2, ShieldCheck, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      {/* Brand Panel (Desktop) */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-slate-900 p-10 text-white lg:col-span-5 lg:flex xl:p-12">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-sky-500/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center gap-2.5 text-white">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 shadow-sm">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-base font-semibold leading-tight tracking-tight">
                HostelHub
              </span>
              <span className="block text-xs text-slate-400">Room Allocation Portal</span>
            </div>
          </Link>
        </div>

        <div className="relative z-10 space-y-6">
          <h2 className="text-3xl font-semibold leading-tight tracking-tight text-white">
            Calm, transparent hostel room management.
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-slate-300">
            Track live room occupancy, create hostel blocks, and manage student allocations through
            role-based dashboards powered by JWT authentication.
          </p>

          <div className="space-y-3 pt-2">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-indigo-300">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">Role-based access</p>
                <p className="text-xs text-slate-400">
                  Dedicated workspaces for students, wardens, and administrators.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">Atomic room allocations</p>
                <p className="text-xs text-slate-400">
                  Real-time capacity checks prevent overbooking and duplicate active assignments.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-500">
          Hostel Room Allocation System &middot; Secure JWT Portal
        </div>
      </div>

      {/* Form Panel */}
      <div className="flex flex-col justify-center px-6 py-10 sm:px-10 lg:col-span-7 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          {/* Mobile Brand */}
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-base font-semibold leading-tight text-slate-900">
                HostelHub
              </span>
              <span className="block text-xs text-slate-500">Room Allocation Portal</span>
            </div>
          </div>

          <div className="mb-7">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
            {subtitle && <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>}
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
            {children}
          </div>

          {footer && <div className="mt-6 text-center text-sm text-slate-600">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
