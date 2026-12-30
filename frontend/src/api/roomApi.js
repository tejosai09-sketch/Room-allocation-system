import axiosClient from './axiosClient';

/**
 * GET /api/rooms
 * Accessible to any authenticated user (student, warden, admin).
 * Returns { success, count, rooms }
 */
export async function getRooms() {
  const { data } = await axiosClient.get('/rooms');
  return data;
}

/**
 * POST /api/rooms
 * Warden-only endpoint.
 * Body: { roomNumber, block, capacity }
 * Returns { success, message, room }
 */
export async function createRoom({ roomNumber, block, capacity }) {
  const { data } = await axiosClient.post('/rooms', {
    roomNumber,
    block,
    capacity: Number(capacity),
  });
  return data;
}
