import { useMemo, useState } from 'react';
import { BedDouble, RefreshCw, Search, UserPlus } from 'lucide-react';
import CopyButton from '../common/CopyButton';
import EmptyState from '../common/EmptyState';
import ErrorAlert from '../common/ErrorAlert';
import LoadingSpinner from '../common/LoadingSpinner';
import StatusBadge from '../common/StatusBadge';

export default function RoomTable({
  rooms = [],
  loading = false,
  error = '',
  onRetry,
  onAllocateRoom,
  showRoomId = false,
  headerAction,
  title = 'Hostel Rooms',
  subtitle = 'Live inventory and bed occupancy from the backend.',
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [blockFilter, setBlockFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const blocks = useMemo(() => {
    const unique = new Set(rooms.map((room) => room.block).filter(Boolean));
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [rooms]);

  const filteredRooms = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return rooms.filter((room) => {
      if (blockFilter !== 'all' && room.block !== blockFilter) return false;
      if (statusFilter !== 'all' && room.status !== statusFilter) return false;
      if (!query) return true;
      return (
        String(room.roomNumber || '').toLowerCase().includes(query) ||
        String(room.block || '').toLowerCase().includes(query) ||
        String(room._id || '').toLowerCase().includes(query)
      );
    });
  }, [rooms, searchQuery, blockFilter, statusFilter]);

  const hasActiveFilters =
    searchQuery.trim() !== '' || blockFilter !== 'all' || statusFilter !== 'all';

  const resetFilters = () => {
    setSearchQuery('');
    setBlockFilter('all');
    setStatusFilter('all');
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200/80 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          )}
          {headerAction}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/50 px-5 py-3.5 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={showRoomId ? 'Search room number, block, or ID...' : 'Search room number or block...'}
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by block"
            value={blockFilter}
            onChange={(e) => setBlockFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="all">All blocks</option>
            {blocks.map((block) => (
              <option key={block} value={block}>
                Block {block}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="all">All statuses</option>
            <option value="available">Available</option>
            <option value="full">Full</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-lg px-2.5 py-2 text-xs font-medium text-indigo-600 hover:bg-indigo-50 cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-5 sm:p-0">
        {error ? (
          <div className="sm:p-5">
            <ErrorAlert variant="error" title="Could not load rooms" message={error} onRetry={onRetry} />
          </div>
        ) : loading ? (
          <LoadingSpinner label="Fetching rooms..." />
        ) : rooms.length === 0 ? (
          <div className="sm:p-5">
            <EmptyState
              icon={BedDouble}
              title="No rooms created yet"
              description="Once a warden adds hostel rooms, they will appear here with live capacity and occupancy."
            />
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="sm:p-5">
            <EmptyState
              icon={Search}
              title="No rooms match your filters"
              description="Try adjusting your search query, block, or status filter."
              action={
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 cursor-pointer"
                >
                  Reset filters
                </button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3">Room</th>
                  <th className="px-5 py-3">Block</th>
                  <th className="px-5 py-3">Occupancy</th>
                  <th className="px-5 py-3">Available</th>
                  <th className="px-5 py-3">Status</th>
                  {showRoomId && <th className="px-5 py-3">Room ID</th>}
                  {onAllocateRoom && <th className="px-5 py-3 text-right">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRooms.map((room) => {
                  const capacity = Number(room.capacity || 0);
                  const occupied = Number(room.occupiedCount || 0);
                  const remaining = Math.max(0, capacity - occupied);
                  const ratio = capacity > 0 ? Math.min(100, Math.round((occupied / capacity) * 100)) : 0;
                  const isFull = room.status === 'full' || remaining === 0;

                  return (
                    <tr key={room._id} className="transition hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <span className="font-semibold text-slate-900">{room.roomNumber}</span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-slate-600">{room.block}</td>
                      <td className="min-w-[160px] px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full transition-all ${
                                isFull ? 'bg-rose-500' : 'bg-indigo-600'
                              }`}
                              style={{ width: `${ratio}%` }}
                            />
                          </div>
                          <span className="shrink-0 text-xs font-medium text-slate-700 tabular-nums">
                            {occupied} / {capacity}
                          </span>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-slate-700 tabular-nums">
                        {remaining} {remaining === 1 ? 'bed' : 'beds'}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <StatusBadge status={isFull ? 'full' : 'available'} />
                      </td>
                      {showRoomId && (
                        <td className="whitespace-nowrap px-5 py-3.5">
                          <div className="flex items-center gap-1">
                            <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-600">
                              {room._id.slice(0, 8)}…{room._id.slice(-4)}
                            </code>
                            <CopyButton value={room._id} label="Copy Room ID" />
                          </div>
                        </td>
                      )}
                      {onAllocateRoom && (
                        <td className="whitespace-nowrap px-5 py-3.5 text-right">
                          <button
                            type="button"
                            disabled={isFull}
                            onClick={() => onAllocateRoom(room)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-1.5 text-xs font-medium text-indigo-700 transition hover:bg-indigo-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400 cursor-pointer"
                          >
                            <UserPlus className="h-3.5 w-3.5" />
                            Allocate
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Footer Count */}
      {!loading && !error && rooms.length > 0 && (
        <div className="border-t border-slate-100 bg-slate-50/40 px-5 py-2.5 text-xs text-slate-500">
          Showing <span className="font-medium text-slate-700">{filteredRooms.length}</span> of{' '}
          <span className="font-medium text-slate-700">{rooms.length}</span> rooms
        </div>
      )}
    </section>
  );
}
