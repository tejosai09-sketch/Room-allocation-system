import { BedDouble, CheckCircle2, DoorOpen, Users } from 'lucide-react';
import { computeRoomStats } from '../../utils/constants';

export default function RoomStatsCards({ rooms = [], loading = false }) {
  const stats = computeRoomStats(rooms);

  const cards = [
    {
      label: 'Total Rooms',
      value: stats.totalRooms,
      helper: `${stats.availableRooms} available · ${stats.fullRooms} full`,
      icon: DoorOpen,
      iconClass: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Total Bed Capacity',
      value: stats.totalCapacity,
      helper: 'Across all hostel blocks',
      icon: BedDouble,
      iconClass: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Occupied Beds',
      value: stats.occupiedBeds,
      helper: `${stats.occupancyRate}% overall occupancy`,
      icon: Users,
      iconClass: 'bg-amber-50 text-amber-600',
      progress: stats.occupancyRate,
    },
    {
      label: 'Available Beds',
      value: stats.availableBeds,
      helper: stats.availableBeds === 0 ? 'All beds currently filled' : 'Ready for allocation',
      icon: CheckCircle2,
      iconClass: 'bg-emerald-50 text-emerald-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ label, value, helper, icon: Icon, iconClass, progress }) => (
        <div
          key={label}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-slate-300/80"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
              {loading ? (
                <div className="mt-2 h-8 w-16 animate-pulse rounded-md bg-slate-200" />
              ) : (
                <p className="mt-1.5 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
                  {value}
                </p>
              )}
            </div>
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconClass}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>

          {typeof progress === 'number' && !loading && (
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  progress >= 90 ? 'bg-rose-500' : progress >= 65 ? 'bg-amber-500' : 'bg-indigo-600'
                }`}
                style={{ width: `${Math.min(100, progress)}%` }}
              />
            </div>
          )}

          <p className="mt-2.5 text-xs text-slate-500">{helper}</p>
        </div>
      ))}
    </div>
  );
}
