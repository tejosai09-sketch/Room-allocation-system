import { useState } from 'react';
import { Plus } from 'lucide-react';
import AllocateStudentModal from '../../components/allocations/AllocateStudentModal';
import ErrorAlert from '../../components/common/ErrorAlert';
import CreateRoomModal from '../../components/rooms/CreateRoomModal';
import RoomStatsCards from '../../components/rooms/RoomStatsCards';
import RoomTable from '../../components/rooms/RoomTable';
import { useRooms } from '../../hooks/useRooms';

export default function RoomsPage() {
  const { rooms, loading, error, refetch } = useRooms();

  const [createOpen, setCreateOpen] = useState(false);
  const [allocateOpen, setAllocateOpen] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [feedback, setFeedback] = useState(null);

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
        ? `Allocation ID: ${allocation._id}${room ? ` · Room ${room.roomNumber} (Block ${room.block})` : ''}.`
        : 'Occupancy updated.',
    });
    refetch();
  };

  const openAllocateForRoom = (room) => {
    setSelectedRoomId(room?._id || '');
    setAllocateOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Rooms</h1>
          <p className="mt-1 text-sm text-slate-500">
            Browse all hostel rooms, copy room IDs, add new rooms, and allocate available beds.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 self-start rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-700 sm:self-auto cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Room
        </button>
      </div>

      {feedback && (
        <ErrorAlert
          variant={feedback.variant}
          title={feedback.title}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <RoomStatsCards rooms={rooms} loading={loading} />

      <RoomTable
        rooms={rooms}
        loading={loading}
        error={error}
        onRetry={refetch}
        onAllocateRoom={openAllocateForRoom}
        showRoomId
        title="All Hostel Rooms"
        subtitle="Manage room inventory via GET /api/rooms and POST /api/rooms."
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
