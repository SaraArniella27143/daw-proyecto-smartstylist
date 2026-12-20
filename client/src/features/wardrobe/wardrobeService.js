import { apiClient } from '../../services/apiClient';
import { getApiErrorMessage } from '../../shared/apiError';

async function getCollection(path) {
  const { data } = await apiClient.get(path);
  return data.data;
}

export function getWardrobeData() {
  return Promise.all([
    getCollection('/api/garments'),
    getCollection('/api/categories'),
    getCollection('/api/colors'),
    getCollection('/api/styles'),
  ]).then(([garments, categories, colors, styles]) => ({
    garments,
    categories,
    colors,
    styles,
  }));
}

export async function getGarmentImage(id, signal) {
  const { data } = await apiClient.get(`/api/garments/${id}/image`, {
    responseType: 'blob',
    signal,
  });
  return data;
}

function toFormData(attributes) {
  const formData = new FormData();
  formData.append('name', attributes.name.trim());
  formData.append('category_id', attributes.category_id);
  formData.append('color_id', attributes.color_id);
  formData.append('style_id', attributes.style_id);
  formData.append('season', attributes.season);

  if (attributes.image) {
    formData.append('image', attributes.image);
  } else if (attributes.removeImage) {
    formData.append('image', '');
  }

  return formData;
}

export async function createGarment(attributes) {
  const { data } = await apiClient.post('/api/garments', toFormData(attributes), {
    headers: { 'Content-Type': 'multipart/form-data', Accept: 'application/json' },
  });
  return data.data;
}

export async function updateGarment(id, attributes) {
  const { data } = await apiClient.post(`/api/garments/${id}`, toFormData(attributes), {
    headers: { 'Content-Type': 'multipart/form-data', Accept: 'application/json' },
  });
  return data.data;
}

export function deleteGarment(id) {
  return apiClient.delete(`/api/garments/${id}`);
}

export function getWardrobeErrorMessage(error, action) {
  return getApiErrorMessage(error, action);
}
