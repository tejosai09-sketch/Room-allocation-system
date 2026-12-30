import axiosClient from './axiosClient';

/**
 * POST /api/allocations
 * Warden-only endpoint.
 * Body: { studentId, roomId }
 * Returns { success, message, allocation }
 */
export async function allocateStudent({ studentId, roomId }) {
  const { data } = await axiosClient.post('/allocations', {
    studentId: studentId.trim(),
    roomId: roomId.trim(),
  });
  return data;
}

/**
 * DELETE /api/allocations/:allocationId
 * Warden-only endpoint.
 * Returns { success, message }
 */
export async function releaseStudent(allocationId) {
  const { data } = await axiosClient.delete(`/allocations/${allocationId.trim()}`);
  return data;
}
