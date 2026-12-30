import { useState } from 'react';
import { ArrowLeftRight, Loader2, Trash2, UserPlus } from 'lucide-react';
import { allocateStudent } from '../../api/allocationApi';
import ReleaseAllocationModal from '../../components/allocations/ReleaseAllocationModal';
import CopyButton from '../../components/common/CopyButton';
import EmptyState from '../../components/common/EmptyState';
import ErrorAlert from '../../components/common/ErrorAlert';
import StatusBadge from '../../components/common/StatusBadge';
import { useRooms } from '../../hooks/useRooms';
import { formatDateTime, getApiErrorMessage, isValidObjectId } from '../../utils/constants';

const SESSION_LOG_KEY = 'hostel_session_allocations';

function readSessionLog() {
  try {
    const raw = sessionStorage.getItem(SESSION_LOG_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function AllocationsPage() {
  const { rooms, loading: roomsLoading, error: roomsError, refetch } = useRooms();

  // Allocate form state
  const [studentId, setStudentId] = useState('');
  const [roomId, setRoomId] = useState('');
  const [allocating, setAllocating] = useState(false);
  const [allocateError, setAllocateError] = useState('');
  const [allocateSuccess, setAllocateSuccess] = useState(null);

  // Release form state
  const [releaseIdInput, setReleaseIdInput] = useState('');
  const [releaseError, setReleaseError] = useState('');
  const [releaseSuccess, setReleaseSuccess] = useState('');
  const [confirmReleaseId, setConfirmReleaseId] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Non-sensitive session activity log (until GET /api/allocations exists)
  const [sessionAllocations, setSessionAllocations] = useState(readSessionLog);

  const persistSessionLog = (nextList) => {
    setSessionAllocations(nextList);
    try {
      sessionStorage.setItem(SESSION_LOG_KEY, JSON.stringify(nextList));
    } catch {
      // Ignore storage quota errors
    }
  };

  const availableRooms = rooms.filter(
    (room) => room.status === 'available' && room.occupiedCount < room.capacity
  );

  const handleAllocateSubmit = async (e) => {
    e.preventDefault();
    setAllocateError('');
    setAllocateSuccess(null);

    if (!isValidObjectId(studentId)) {
      setAllocateError('Student ID must be a valid 24-character MongoDB ObjectId.');
      return;
    }

    if (!isValidObjectId(roomId)) {
      setAllocateError('Please select a room from the list.');
      return;
    }

    try {
      setAllocating(true);
      const data = await allocateStudent({ studentId, roomId });
      const allocation = data?.allocation;
      const room = rooms.find((r) => r._id === roomId);

      setAllocateSuccess({
        message: data?.message || 'Student allocated successfully.',
        allocationId: allocation?._id || '',
        roomLabel: room ? `Room ${room.roomNumber} (Block ${room.block})` : roomId,
      });

      if (allocation?._id) {
        const entry = {
          id: allocation._id,
          studentId: allocation.student || studentId.trim(),
          roomId: allocation.room || roomId.trim(),
          roomLabel: room ? `Room ${room.roomNumber} (Block ${room.block})` : 'Room',
          status: allocation.status || 'active',
          allocatedAt: allocation.allocatedAt || new Date().toISOString(),
        };
        persistSessionLog([entry, ...sessionAllocations.filter((item) => item.id !== entry.id)]);
      }

      setStudentId('');
      setRoomId('');
      refetch();
    } catch (err) {
      setAllocateError(getApiErrorMessage(err, 'Failed to allocate student.'));
    } finally {
      setAllocating(false);
    }
  };

  const handleOpenReleaseConfirm = (e) => {
    e.preventDefault();
    setReleaseError('');
    setReleaseSuccess('');

    if (!isValidObjectId(releaseIdInput)) {
      setReleaseError('Allocation ID must be a valid 24-character MongoDB ObjectId.');
      return;
    }

    setConfirmReleaseId(releaseIdInput.trim());
    setConfirmOpen(true);
  };

  const handleReleased = (releasedId, message) => {
    setReleaseSuccess(message || 'Student successfully removed from room.');
    setReleaseIdInput('');
    persistSessionLog(
      sessionAllocations.map((item) =>
        item.id === releasedId
          ? { ...item, status: 'released', releasedAt: new Date().toISOString() }
          : item
      )
    );
    refetch();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Allocations</h1>
        <p className="mt-1 text-sm text-slate-500">
          Assign students to available rooms or release active allocations using the existing
          backend endpoints.
        </p>
      </div>

      <ErrorAlert
        variant="info"
        title="Backend API limitation"
        message="The backend currently exposes POST /api/allocations and DELETE /api/allocations/:allocationId, without GET /api/allocations or GET /api/users. Enter Student/Allocation ObjectIds manually or use the session log below for IDs created during this browser session."
      />

      {roomsError && (
        <ErrorAlert
          variant="error"
          title="Could not load rooms for allocation dropdown"
          message={roomsError}
          onRetry={refetch}
        />
      )}

      {/* Dual Action Forms */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Allocate Student */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Allocate Student</h2>
              <p className="text-xs text-slate-500">POST /api/allocations</p>
            </div>
          </div>

          <form onSubmit={handleAllocateSubmit} className="mt-5 space-y-4">
            {allocateError && (
              <ErrorAlert
                variant="error"
                message={allocateError}
                onDismiss={() => setAllocateError('')}
              />
            )}

            {allocateSuccess && (
              <ErrorAlert
                variant="success"
                title={allocateSuccess.message}
                message={
                  allocateSuccess.allocationId
                    ? `${allocateSuccess.roomLabel} · Allocation ID: ${allocateSuccess.allocationId}`
                    : allocateSuccess.roomLabel
                }
                onDismiss={() => setAllocateSuccess(null)}
              />
            )}

            <div>
              <label htmlFor="alloc-student-id" className="block text-sm font-medium text-slate-700">
                Student ID (MongoDB ObjectId)
              </label>
              <input
                id="alloc-student-id"
                type="text"
                required
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="e.g., 675a12bc34de56f789012345"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label htmlFor="alloc-room-id" className="block text-sm font-medium text-slate-700">
                Room
              </label>
              <select
                id="alloc-room-id"
                required
                disabled={roomsLoading}
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-50"
              >
                <option value="">
                  {roomsLoading ? 'Loading rooms...' : 'Select an available room...'}
                </option>
                {rooms.map((room) => {
                  const isFull = room.status === 'full' || room.occupiedCount >= room.capacity;
                  return (
                    <option key={room._id} value={room._id} disabled={isFull}>
                      Room {room.roomNumber} (Block {room.block}) — {room.occupiedCount}/
                      {room.capacity} {isFull ? '· Full' : 'occupied'}
                    </option>
                  );
                })}
              </select>
              {!roomsLoading && rooms.length > 0 && availableRooms.length === 0 && (
                <p className="mt-1.5 text-xs text-rose-600">
                  Every room is currently full. Create a room or release an allocation first.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={allocating || roomsLoading || availableRooms.length === 0}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
            >
              {allocating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Allocating...
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  Allocate Student
                </>
              )}
            </button>
          </form>
        </section>

        {/* Release Student */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Trash2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Release Allocation</h2>
              <p className="text-xs text-slate-500">DELETE /api/allocations/:allocationId</p>
            </div>
          </div>

          <form onSubmit={handleOpenReleaseConfirm} className="mt-5 space-y-4">
            {releaseError && (
              <ErrorAlert
                variant="error"
                message={releaseError}
                onDismiss={() => setReleaseError('')}
              />
            )}

            {releaseSuccess && (
              <ErrorAlert
                variant="success"
                message={releaseSuccess}
                onDismiss={() => setReleaseSuccess('')}
              />
            )}

            <div>
              <label htmlFor="release-alloc-id" className="block text-sm font-medium text-slate-700">
                Allocation ID (MongoDB ObjectId)
              </label>
              <input
                id="release-alloc-id"
                type="text"
                required
                value={releaseIdInput}
                onChange={(e) => setReleaseIdInput(e.target.value)}
                placeholder="e.g., 675b98fe76dc54ba32109876"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
              />
              <p className="mt-1.5 text-xs text-slate-500">
                Releases the active allocation and frees one bed in the associated room.
              </p>
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              Release Student from Room
            </button>
          </form>
        </section>
      </div>

      {/* Session Allocation Activity Log */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex flex-col gap-1 border-b border-slate-200/80 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Created in This Browser Session
            </h2>
            <p className="text-xs text-slate-500">
              Temporary local log of allocations returned by POST /api/allocations (cleared when
              the tab closes).
            </p>
          </div>
          {sessionAllocations.length > 0 && (
            <button
              type="button"
              onClick={() => persistSessionLog([])}
              className="self-start text-xs font-medium text-slate-500 hover:text-slate-800 sm:self-auto cursor-pointer"
            >
              Clear session log
            </button>
          )}
        </div>

        {sessionAllocations.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={ArrowLeftRight}
              title="No allocations created in this session"
              description="When you allocate a student above, the returned Allocation ID will appear here for easy copying or quick release."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3">Allocation ID</th>
                  <th className="px-5 py-3">Student ID</th>
                  <th className="px-5 py-3">Room</th>
                  <th className="px-5 py-3">Allocated At</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sessionAllocations.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <div className="flex items-center gap-1">
                        <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-700">
                          {entry.id}
                        </code>
                        <CopyButton value={entry.id} label="Copy Allocation ID" />
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs text-slate-600">
                      {entry.studentId}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-800">
                      {entry.roomLabel}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-500">
                      {formatDateTime(entry.allocatedAt)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <StatusBadge status={entry.status} />
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right">
                      {entry.status === 'active' ? (
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmReleaseId(entry.id);
                            setConfirmOpen(true);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Release
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Released</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ReleaseAllocationModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        allocationId={confirmReleaseId}
        onReleased={handleReleased}
      />
    </div>
  );
}
