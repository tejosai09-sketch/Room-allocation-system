import { useEffect, useState } from 'react';
import { Loader2, Trash2, X } from 'lucide-react';
import { releaseStudent } from '../../api/allocationApi';
import { getApiErrorMessage, isValidObjectId } from '../../utils/constants';
import ErrorAlert from '../common/ErrorAlert';

function ReleaseAllocationDialog({ onClose, allocationId, onReleased }) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [submitting, onClose]);

  const handleConfirm = async () => {
    setError('');
    if (!isValidObjectId(allocationId)) {
      setError('Invalid allocation ID format.');
      return;
    }

    try {
      setSubmitting(true);
      const data = await releaseStudent(allocationId);
      onReleased?.(allocationId, data.message);
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to release student from room.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="release-allocation-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
        onClick={() => !submitting && onClose()}
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4">
          <h2 id="release-allocation-title" className="text-base font-semibold text-slate-900">
            Release Allocation
          </h2>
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

        <div className="space-y-4 p-6">
          {error && <ErrorAlert variant="error" message={error} />}

          <p className="text-sm text-slate-600">
            Are you sure you want to release this active allocation? The student will be removed
            from the room and the room&apos;s occupancy count will decrease by 1.
          </p>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Allocation ID
            </p>
            <p className="mt-1 break-all font-mono text-xs text-slate-800">{allocationId}</p>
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
              type="button"
              disabled={submitting}
              onClick={handleConfirm}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Releasing...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  Confirm Release
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ReleaseAllocationModal({ isOpen, onClose, allocationId = '', onReleased }) {
  if (!isOpen) return null;
  return (
    <ReleaseAllocationDialog
      key={allocationId}
      onClose={onClose}
      allocationId={allocationId}
      onReleased={onReleased}
    />
  );
}
