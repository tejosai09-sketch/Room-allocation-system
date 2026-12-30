import { BedDouble, IdCard, Info } from 'lucide-react';
import CopyButton from '../../components/common/CopyButton';
import StatusBadge from '../../components/common/StatusBadge';
import RoomStatsCards from '../../components/rooms/RoomStatsCards';
import RoomTable from '../../components/rooms/RoomTable';
import { useAuth } from '../../context/useAuth';
import { useRooms } from '../../hooks/useRooms';

export default function StudentDashboard() {
  const { user } = useAuth();
  const { rooms, loading, error, refetch } = useRooms();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Welcome back{user?.name ? `, ${user.name}` : ''}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Browse live hostel room availability and review your account details.
          </p>
        </div>
        <StatusBadge status="student" label="Student Account" className="self-start sm:self-auto" />
      </div>

      {/* Stats */}
      <RoomStatsCards rooms={rooms} loading={loading} />

      {/* Student Profile & Allocation Status */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <IdCard className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">My Student Details</h2>
              <p className="text-xs text-slate-500">Share your Student ID with a warden for room assignment.</p>
            </div>
          </div>

          <dl className="mt-4 divide-y divide-slate-100 text-sm">
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-slate-500">Name</dt>
              <dd className="font-medium text-slate-900">{user?.name || '—'}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-slate-500">Email</dt>
              <dd className="font-medium text-slate-900">{user?.email || '—'}</dd>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <dt className="text-slate-500">Student ID</dt>
              <dd className="flex items-center gap-1.5">
                <code className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs text-slate-800">
                  {user?.id || '—'}
                </code>
                {user?.id && <CopyButton value={user.id} label="Copy Student ID" />}
              </dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <BedDouble className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">My Room Allocation</h2>
              <p className="text-xs text-slate-500">Personal assignment status</p>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-3 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 text-sm text-indigo-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
            <div>
              <p className="font-medium">Allocation lookup endpoint not available yet</p>
              <p className="mt-1 text-xs leading-relaxed text-indigo-800/80">
                The backend does not currently provide a route to fetch a student&apos;s own active
                room allocation (e.g., <code className="font-mono">GET /api/allocations/my</code>).
                Once added, your assigned room number and block will appear here automatically.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Live Room Availability */}
      <RoomTable
        rooms={rooms}
        loading={loading}
        error={error}
        onRetry={refetch}
        title="Available Hostel Rooms"
        subtitle="Real-time view of hostel rooms retrieved from GET /api/rooms."
      />
    </div>
  );
}
