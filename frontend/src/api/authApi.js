import axiosClient from './axiosClient';

/**
 * POST /api/auth/register
 * Public registration — backend allows only student role.
 */
export async function registerUser({ name, email, password }) {
  const { data } = await axiosClient.post('/auth/register', {
    name,
    email,
    password,
  });
  return data;
}

/**
 * POST /api/auth/login
 * Returns { success, message, token, user: { id, name, email, role } }
 */
export async function loginUser({ email, password }) {
  const { data } = await axiosClient.post('/auth/login', {
    email,
    password,
  });
  return data;
}
