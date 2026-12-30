import { useMemo, useState } from 'react';
import { ArrowRight, BedDouble, Plus, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import AllocateStudentModal from '../../components/allocations/AllocateStudentModal';
import ErrorAlert from '../../components/common/ErrorAlert';
import CreateRoomModal from '../../components/rooms/CreateRoomModal';
import RoomStatsCards from '../../components/rooms/RoomStatsCards';
import RoomTable from '../../components/rooms/RoomTable';
import { useAuth } from '../../context/useAuth';
import { useRooms } from '../../hooks/useRooms';

export default function WardenDashboard() {
  const { user } = useAuth();
  const { rooms, loading, error, refetch } = useRooms();

  const [createOpen, setCreateOpen] = useState(false);
  const [allocateOpen, setAllocateOpen] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [feedback, setFeedback] = useState(null);

  const blockBreakdown = useMemo(() => {
    const map = new Map();
    rooms.forEach((room) => {
      const key = room.block || 'Unassigned';
      const current = map.get(key) || { block: key, rooms: 0, capacity: 0, occupied: 0 };
      current.rooms += 1;
      current.capacity += Number(room.capacity || 0);
      current.occupied += Number(room.occupiedCount || 0);
      map.set(key, current);
    });
    return Array.from(map.values()).sort((a, b) => a.block.localeCompare(b.block));
  }, [rooms]);

  const openAllocateForRoom = (room) => {
    setSelectedRoomId(room?._id || '');
    setAllocateOpen(true);
  };

  const handleRoomCreated = (room, message) => {
    setFeedback({
      variant: 'success',
      message: message || `Room ${room?.roomNumber || ''} created successfully.`,
    });
    refetch();
  };

  const handleAllocated = (allocation, room, message) => {
    setFeedback({
      variant: 'success',
      title: message || 'Student allocated successfully.',
      message: allocation?._id
        ? `Allocation ID: ${allocation._id}${room ? ` · Room ${room.roomNumber} (Block ${room.block})` : ''}. Save this ID if you need to release the allocation later.`
        : 'Room occupancy has been updated.',
    });
    refetch();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Warden Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Signed in as {user?.name || user?.email || 'Warden'}. Manage hostel rooms and student
            bed allocations.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => openAllocateForRoom(null)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 cursor-pointer"
          >
            <UserPlus className="h-4 w-4 text-indigo-600" />
            Allocate Student
          </button>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Room
          </button>
        </div>
      </div>

      {feedback && (
        <ErrorAlert
          variant={feedback.variant}
          title={feedback.title}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* KPIs */}
      <RoomStatsCards rooms={rooms} loading={loading} />

      {/* Block Breakdown & Quick Links */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Occupancy by Block</h2>
              <p className="text-xs text-slate-500">Aggregated from live room records</p>
            </div>
            <Link
              to="/warden/rooms"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              Manage rooms
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="mt-4 space-y-3">
              {[1, 2].map((idx) => (
                <div key={idx} className="h-10 animate-pulse rounded-lg bg-slate-100" />
              ))}
            </div>
          ) : blockBreakdown.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">
              No blocks yet. Add your first room to see occupancy analytics.
            </p>
          ) : (
            <div className="mt-4 space-y-3.5">
              {blockBreakdown.map((item) => {
                const percent =
                  item.capacity > 0 ? Math.round((item.occupied / item.capacity) * 100) : 0;
                return (
                  <div key={item.block} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-800">
                        Block {item.block}{' '}
                        <span className="text-xs font-normal text-slate-500">
                          ({item.rooms} {item.rooms === 1 ? 'room' : 'rooms'})
                        </span>
                      </span>
                      <span className="text-xs font-medium text-slate-600 tabular-nums">
                        {item.occupied}/{item.capacity} beds ({percent}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all ${
                          percent >= 90 ? 'bg-rose-500' : 'bg-indigo-600'
                        }`}
                        style={{ width: `${Math.min(100, percent)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <Link
            to="/warden/rooms"
            className="group flex flex-1 flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-indigo-200 hover:bg-indigo-50/30"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <BedDouble className="h-5 w-5" />
            </div>
            <div className="mt-4">
              <h3 className="flex items-center justify-between text-sm font-semibold text-slate-900">
                Room Management
                <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600" />
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                View room IDs, filter by block, and add new hostel rooms.
              </p>
            </div>
          </Link>

          <Link
            to="/warden/allocations"
            className="group flex flex-1 flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-indigo-200 hover:bg-indigo-50/30"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <UserPlus className="h-5 w-5" />
            </div>
            <div className="mt-4">
              <h3 className="flex items-center justify-between text-sm font-semibold text-slate-900">
                Allocations Console
                <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-600" />
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Assign students to rooms or release active allocations by ID.
              </p>
            </div>
          </Link>
        </div>
      </div>

      {/* Rooms Table */}
      <RoomTable
        rooms={rooms}
        loading={loading}
        error={error}
        onRetry={refetch}
        onAllocateRoom={openAllocateForRoom}
        showRoomId
      />

      <CreateRoomModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onRoomCreated={handleRoomCreated}
      />
      <AllocateStudentModal
        isOpen={allocateOpen}
        onClose={() => setAllocateOpen(false)}
        rooms={rooms}
        initialRoomId={selectedRoomId}
        onAllocated={handleAllocated}
      />
    </div>
  );
}
