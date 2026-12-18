import { apiClient } from '../../services/apiClient';
import { getApiErrorMessage } from '../../shared/apiError';

async function getCollection(path) {
  const { data } = await apiClient.get(path);
  return data.data;
}

export async function getInspirationOptions() {
  const [colors, styles] = await Promise.all([
    getCollection('/api/colors'),
    getCollection('/api/styles'),
  ]);

  return { colors, styles };
}

export async function getOutfitSuggestions(filters) {
  const { data } = await apiClient.get('/api/outfits/suggestions', { params: filters });
  return data.data;
}

export function getInspirationErrorMessage(error) {
  return getApiErrorMessage(error, 'cargar las sugerencias');
}
