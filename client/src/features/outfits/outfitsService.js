import { apiClient } from '../../services/apiClient';
import { getApiErrorMessage } from '../../shared/apiError';

async function getCollection(path) {
  const { data } = await apiClient.get(path);
  return data.data;
}

export async function getOutfitsData() {
  const [outfits, garments] = await Promise.all([
    getCollection('/api/outfits'),
    getCollection('/api/garments'),
  ]);

  return { outfits, garments };
}

export async function createOutfit(attributes) {
  const { data } = await apiClient.post('/api/outfits', attributes);
  return data.data;
}

export async function updateOutfit(id, attributes) {
  const { data } = await apiClient.put(`/api/outfits/${id}`, attributes);
  return data.data;
}

export async function replaceOutfitGarments(id, garments) {
  const { data } = await apiClient.put(`/api/outfits/${id}/garments`, { garments });
  return data.data;
}

export function deleteOutfit(id) {
  return apiClient.delete(`/api/outfits/${id}`);
}

export function getOutfitsErrorMessage(error, action) {
  return getApiErrorMessage(error, action);
}
