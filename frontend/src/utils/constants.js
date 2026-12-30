export const ROLES = {
  STUDENT: 'student',
  WARDEN: 'warden',
  ADMIN: 'admin',
};

export const ROLE_HOME_PATHS = {
  [ROLES.STUDENT]: '/student',
  [ROLES.WARDEN]: '/warden',
  [ROLES.ADMIN]: '/admin',
};

export const ROLE_LABELS = {
  [ROLES.STUDENT]: 'Student',
  [ROLES.WARDEN]: 'Warden',
  [ROLES.ADMIN]: 'Administrator',
};

export const STORAGE_KEYS = {
  TOKEN: 'hostel_auth_token',
  USER: 'hostel_auth_user',
};

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

export function isValidObjectId(value) {
  return typeof value === 'string' && OBJECT_ID_REGEX.test(value.trim());
}

/**
 * Extract a readable message from an Axios error or generic Error.
 */
export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ERR_NETWORK') {
    return 'Unable to reach the backend server. Make sure the API is running and accessible.';
  }
  if (error?.message) {
    return error.message;
  }
  return fallback;
}

/**
 * Safely decode the payload of a JWT solely to inspect its `exp` claim on the client.
 * Never used for security enforcement — the backend always verifies signatures.
 */
export function decodeJwtPayload(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
}

export function isTokenExpired(token) {
  const payload = decodeJwtPayload(token);
  if (!payload) return true;
  if (typeof payload.exp !== 'number') return false;
  return Date.now() >= payload.exp * 1000;
}

export function computeRoomStats(rooms = []) {
  const totalRooms = rooms.length;
  const totalCapacity = rooms.reduce((sum, room) => sum + Number(room.capacity || 0), 0);
  const occupiedBeds = rooms.reduce((sum, room) => sum + Number(room.occupiedCount || 0), 0);
  const availableBeds = Math.max(0, totalCapacity - occupiedBeds);
  const availableRooms = rooms.filter((room) => room.status === 'available').length;
  const fullRooms = rooms.filter((room) => room.status === 'full').length;
  const occupancyRate = totalCapacity > 0 ? Math.round((occupiedBeds / totalCapacity) * 100) : 0;

  return {
    totalRooms,
    totalCapacity,
    occupiedBeds,
    availableBeds,
    availableRooms,
    fullRooms,
    occupancyRate,
  };
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}
