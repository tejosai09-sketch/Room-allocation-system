import { useEffect, useState } from 'react';
import { Loader2, Plus, X } from 'lucide-react';
import { createRoom } from '../../api/roomApi';
import { getApiErrorMessage } from '../../utils/constants';
import ErrorAlert from '../common/ErrorAlert';

function CreateRoomDialog({ onClose, onRoomCreated }) {
  const [roomNumber, setRoomNumber] = useState('');
  const [block, setBlock] = useState('');
  const [capacity, setCapacity] = useState('2');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [submitting, onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedRoom = roomNumber.trim();
    const trimmedBlock = block.trim();
    const parsedCapacity = Number(capacity);

    if (!trimmedRoom || !trimmedBlock || !capacity) {
      setError('Room number, block, and capacity are required.');
      return;
    }

    if (!Number.isInteger(parsedCapacity) || parsedCapacity < 1) {
      setError('Capacity must be a positive whole number.');
      return;
    }

    try {
      setSubmitting(true);
      const data = await createRoom({
        roomNumber: trimmedRoom,
        block: trimmedBlock,
        capacity: parsedCapacity,
      });
      onRoomCreated?.(data.room, data.message);
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to create room.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-room-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
        onClick={() => !submitting && onClose()}
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4">
          <div>
            <h2 id="create-room-title" className="text-base font-semibold text-slate-900">
              Add New Room
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">Creates a room via POST /api/rooms</p>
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

          <div>
            <label htmlFor="room-number" className="block text-sm font-medium text-slate-700">
              Room Number
            </label>
            <input
              id="room-number"
              type="text"
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
              placeholder="e.g., A-101"
              required
              autoFocus
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label htmlFor="room-block" className="block text-sm font-medium text-slate-700">
              Block
            </label>
            <input
              id="room-block"
              type="text"
              value={block}
              onChange={(e) => setBlock(e.target.value)}
              placeholder="e.g., A"
              required
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label htmlFor="room-capacity" className="block text-sm font-medium text-slate-700">
              Bed Capacity
            </label>
            <input
              id="room-capacity"
              type="number"
              min="1"
              step="1"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              required
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <p className="mt-1 text-xs text-slate-500">Must be a positive whole number (min 1).</p>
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
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Create Room
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CreateRoomModal({ isOpen, onClose, onRoomCreated }) {
  if (!isOpen) return null;
  return <CreateRoomDialog onClose={onClose} onRoomCreated={onRoomCreated} />;
}
