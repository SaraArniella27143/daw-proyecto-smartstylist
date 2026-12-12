import { apiClient } from '../../services/apiClient';
import { getApiErrorMessage } from '../../shared/apiError';

const catalogPaths = {
  categories: '/api/categories',
  colors: '/api/colors',
  styles: '/api/styles',
};

async function getCollection(path) {
  const { data } = await apiClient.get(path);
  return data.data;
}

export async function getCatalogData() {
  const [categories, colors, styles] = await Promise.all([
    getCollection(catalogPaths.categories),
    getCollection(catalogPaths.colors),
    getCollection(catalogPaths.styles),
  ]);

  return { categories, colors, styles };
}

export async function createCatalogItem(type, attributes) {
  const { data } = await apiClient.post(catalogPaths[type], attributes);
  return data.data;
}

export async function updateCatalogItem(type, id, attributes) {
  const { data } = await apiClient.put(`${catalogPaths[type]}/${id}`, attributes);
  return data.data;
}

export function deleteCatalogItem(type, id) {
  return apiClient.delete(`${catalogPaths[type]}/${id}`);
}

export function getCatalogErrorMessage(error, action) {
  if (error?.response?.status === 409) {
    return 'No se puede eliminar porque este elemento está asociado a prendas.';
  }

  return getApiErrorMessage(error, action);
}
