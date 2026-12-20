import axios from 'axios';
import { clearAuthToken, getAuthToken, setAuthToken } from '../features/auth/authToken';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

if (!apiBaseUrl) {
    throw new Error('Falta VITE_API_BASE_URL. Configúrala en client/.env.local.');
}

export const apiClient = axios.create({
    baseURL: apiBaseUrl,
    headers: { 'Content-Type': 'application/json' },
    timeout: 10000,
});

// Interceptor de petición: inyección de token.
apiClient.interceptors.request.use((config) => {
    const token = getAuthToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
    failedQueue.forEach(({ resolve, reject }) => {
        if (error) reject(error);
        else resolve(token);
    });
    failedQueue = [];
};

// Ante un 401, intenta refrescar el token una sola vez; si falla, invalida la sesión.
apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        const requestPath = String(originalRequest?.url || '').split('?')[0];
        const isAuthRequest = [
            '/api/login',
            '/api/register',
            '/api/logout',
            '/api/refresh',
        ].some((path) => requestPath.endsWith(path));

        if (
            error.response?.status === 401 &&
            !isAuthRequest &&
            originalRequest &&
            !originalRequest._retry
        ) {
            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    failedQueue.push({ resolve, reject });
                }).then((newToken) => {
                    originalRequest.headers.Authorization = `Bearer ${newToken}`;
                    return apiClient(originalRequest);
                });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                const { data } = await apiClient.post('/api/refresh');
                const newToken = data.access_token;

                setAuthToken(newToken);
                apiClient.defaults.headers.Authorization = `Bearer ${newToken}`;
                processQueue(null, newToken);

                originalRequest.headers.Authorization = `Bearer ${newToken}`;
                return apiClient(originalRequest);
            } catch (refreshError) {
                processQueue(refreshError, null);
                clearAuthToken();
                window.dispatchEvent(new Event('auth:expired'));
                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }

        return Promise.reject(error);
    }
);
