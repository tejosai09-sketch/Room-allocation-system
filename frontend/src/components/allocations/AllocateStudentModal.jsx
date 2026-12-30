import { useEffect, useState } from 'react';
import { Loader2, UserPlus, X } from 'lucide-react';
import { allocateStudent } from '../../api/allocationApi';
import { getApiErrorMessage, isValidObjectId } from '../../utils/constants';
import ErrorAlert from '../common/ErrorAlert';

function AllocateStudentDialog({ onClose, rooms, initialRoomId, onAllocated }) {
  const [studentId, setStudentId] = useState('');
  const [roomId, setRoomId] = useState(initialRoomId || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [submitting, onClose]);

  const availableRooms = rooms.filter(
    (room) => room.status === 'available' && room.occupiedCount < room.capacity
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isValidObjectId(studentId)) {
      setError('Please enter a valid 24-character MongoDB Student ObjectId.');
      return;
    }

    if (!isValidObjectId(roomId)) {
      setError('Please select a valid room.');
      return;
    }

    try {
      setSubmitting(true);
      const data = await allocateStudent({ studentId, roomId });
      const selectedRoom = rooms.find((r) => r._id === roomId);
      onAllocated?.(data.allocation, selectedRoom, data.message);
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to allocate student.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="allocate-student-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
        onClick={() => !submitting && onClose()}
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4">
          <div>
            <h2 id="allocate-student-title" className="text-base font-semibold text-slate-900">
              Allocate Student to Room
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">Assigns a bed via POST /api/allocations</p>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {error && <ErrorAlert variant="error" message={error} />}

          <ErrorAlert
            variant="info"
            message="Because the backend does not expose a student list endpoint yet, paste the student's MongoDB ObjectId directly."
          />

          <div>
            <label htmlFor="modal-student-id" className="block text-sm font-medium text-slate-700">
              Student ID
            </label>
            <input
              id="modal-student-id"
              type="text"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              placeholder="e.g., 675a12bc34de56f789012345"
              required
              autoFocus
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label htmlFor="modal-room-id" className="block text-sm font-medium text-slate-700">
              Select Room
            </label>
            <select
              id="modal-room-id"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              required
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="">Choose an available room...</option>
              {rooms.map((room) => {
                const isFull = room.status === 'full' || room.occupiedCount >= room.capacity;
                return (
                  <option key={room._id} value={room._id} disabled={isFull}>
                    Room {room.roomNumber} (Block {room.block}) — {room.occupiedCount}/{room.capacity}{' '}
                    {isFull ? '· Full' : 'occupied'}
                  </option>
                );
              })}
            </select>
            {availableRooms.length === 0 && (
              <p className="mt-1 text-xs text-rose-600">No rooms currently have available beds.</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || availableRooms.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Allocating...
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  Confirm Allocation
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AllocateStudentModal({
  isOpen,
  onClose,
  rooms = [],
  initialRoomId = '',
  onAllocated,
}) {
  if (!isOpen) return null;
  return (
    <AllocateStudentDialog
      key={initialRoomId || 'default'}
      onClose={onClose}
      rooms={rooms}
      initialRoomId={initialRoomId}
      onAllocated={onAllocated}
    />
  );
}
