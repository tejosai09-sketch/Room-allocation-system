import { CheckCircle2, Lock, Shield } from 'lucide-react';
import ErrorAlert from '../../components/common/ErrorAlert';
import StatusBadge from '../../components/common/StatusBadge';
import RoomStatsCards from '../../components/rooms/RoomStatsCards';
import RoomTable from '../../components/rooms/RoomTable';
import { useAuth } from '../../context/useAuth';
import { useRooms } from '../../hooks/useRooms';

const CAPABILITY_ITEMS = [
  {
    label: 'View hostel rooms',
    endpoint: 'GET /api/rooms',
    available: true,
    note: 'Allowed for all authenticated roles via protect middleware.',
  },
  {
    label: 'Create hostel rooms',
    endpoint: 'POST /api/rooms',
    available: false,
    note: 'Currently restricted by wardenOnly middleware (returns 403 for admin).',
  },
  {
    label: 'Allocate / release students',
    endpoint: 'POST / DELETE /api/allocations',
    available: false,
    note: 'Currently restricted by wardenOnly middleware (returns 403 for admin).',
  },
  {
    label: 'Manage users & wardens',
    endpoint: 'Not implemented',
    available: false,
    note: 'Requires new admin endpoints for listing users, creating wardens, and editing rooms.',
  },
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const { rooms, loading, error, refetch } = useRooms();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Admin Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Signed in as {user?.name || user?.email || 'Administrator'}. Live room overview and
            backend permission status.
          </p>
        </div>
        <StatusBadge status="admin" label="Administrator" className="self-start sm:self-auto" />
      </div>

      <ErrorAlert
        variant="warning"
        title="Limited admin backend permissions"
        message="Your current Express backend uses a strict wardenOnly check (req.user.role === 'warden'), and does not yet include admin user-management endpoints. Admins can currently monitor rooms via GET /api/rooms."
      />

      <RoomStatsCards rooms={rooms} loading={loading} />

      {/* API Capability Matrix */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Current Backend Capabilities</h2>
            <p className="text-xs text-slate-500">Mapped directly to the existing Express routes</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {CAPABILITY_ITEMS.map((item) => (
            <div
              key={item.label}
              className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4"
            >
              {item.available ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium text-slate-900">{item.label}</p>
                  <StatusBadge
                    status={item.available ? 'available' : 'restricted'}
                    label={item.available ? 'Available' : 'Backend limited'}
                  />
                </div>
                <p className="mt-1 font-mono text-xs text-slate-500">{item.endpoint}</p>
                <p className="mt-1 text-xs text-slate-600">{item.note}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <RoomTable
        rooms={rooms}
        loading={loading}
        error={error}
        onRetry={refetch}
        showRoomId
        title="Hostel Room Inventory (Read-Only)"
        subtitle="Retrieved from GET /api/rooms."
      />
    </div>
  );
}
