import { useCallback, useEffect, useMemo, useState } from 'react';
import { loginUser as loginApi, registerUser as registerApi } from '../api/authApi';
import { setUnauthorizedHandler } from '../api/axiosClient';
import {
  decodeJwtPayload,
  isTokenExpired,
  ROLE_HOME_PATHS,
  STORAGE_KEYS,
} from '../utils/constants';

import { AuthContext } from './useAuth';

function readInitialAuth() {
  try {
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    const rawUser = localStorage.getItem(STORAGE_KEYS.USER);

    if (!token || isTokenExpired(token)) {
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER);
      return { token: null, user: null };
    }

    let user = rawUser ? JSON.parse(rawUser) : null;

    if (!user) {
      const payload = decodeJwtPayload(token);
      if (payload?.id && payload?.role) {
        user = { id: payload.id, role: payload.role, name: '', email: '' };
      } else {
        localStorage.removeItem(STORAGE_KEYS.TOKEN);
        localStorage.removeItem(STORAGE_KEYS.USER);
        return { token: null, user: null };
      }
    }

    return { token, user };
  } catch {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    return { token: null, user: null };
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readInitialAuth);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    setAuth({ token: null, user: null });
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout();
    });
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  // Keep auth state synchronized across browser tabs
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === STORAGE_KEYS.TOKEN || event.key === STORAGE_KEYS.USER) {
        setAuth(readInitialAuth());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await loginApi(credentials);
    if (!data?.token || !data?.user) {
      throw new Error('Invalid login response received from the server.');
    }
    localStorage.setItem(STORAGE_KEYS.TOKEN, data.token);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data.user));
    setAuth({ token: data.token, user: data.user });
    return data;
  }, []);

  const register = useCallback(async (payload) => {
    return registerApi(payload);
  }, []);

  const value = useMemo(() => {
    const role = auth.user?.role || null;
    const isAuthenticated = Boolean(auth.token && auth.user);
    const homePath = role ? ROLE_HOME_PATHS[role] || '/login' : '/login';

    return {
      token: auth.token,
      user: auth.user,
      role,
      isAuthenticated,
      homePath,
      login,
      register,
      logout,
    };
  }, [auth, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
