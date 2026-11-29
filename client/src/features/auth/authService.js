import { apiClient } from '../../services/apiClient';

export async function login(credentials) {
  const { data } = await apiClient.post('/api/login', credentials);
  return data;
}

export async function register(credentials) {
  const { data } = await apiClient.post('/api/register', credentials);
  return data;
}

export async function getCurrentUser() {
  const { data } = await apiClient.get('/api/user');
  return data.user;
}

export function logout() {
  return apiClient.post('/api/logout');
}
