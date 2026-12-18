import { apiClient } from '../../services/apiClient';
import { getApiErrorMessage } from '../../shared/apiError';

async function getCollection(path, params) {
  const { data } = await apiClient.get(path, { params });
  return data.data;
}

export async function getScheduleForDate(date) {
  const schedules = await getSchedules({ from: date, to: date });
  return schedules[0] || null;
}

export function getSchedules(filters) {
  return getCollection('/api/schedules', filters);
}

export async function getPlannerData(filters) {
  const [schedules, outfits] = await Promise.all([
    getSchedules(filters),
    getCollection('/api/outfits'),
  ]);

  return {
    schedules,
    outfits: outfits.filter((outfit) => outfit.is_complete),
  };
}

export async function getSchedule(id) {
  const { data } = await apiClient.get(`/api/schedules/${id}`);
  return data.data;
}

export async function createSchedule(attributes) {
  const { data } = await apiClient.post('/api/schedules', attributes);
  return data.data;
}

export async function updateSchedule(id, attributes) {
  const { data } = await apiClient.put(`/api/schedules/${id}`, attributes);
  return data.data;
}

export function deleteSchedule(id) {
  return apiClient.delete(`/api/schedules/${id}`);
}

export function getPlannerErrorMessage(error, action) {
  return getApiErrorMessage(error, action);
}
