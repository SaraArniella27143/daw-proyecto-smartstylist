import axios from 'axios'; 
import { clearAuthToken, getAuthToken } from '../features/auth/authToken';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

if (!apiBaseUrl) {
    throw new Error('Falta VITE_API_BASE_URL. Configúrala en client/.env.local.');
}

export const apiClient = axios.create({ 
    baseURL: apiBaseUrl,
    headers: { 'Content-Type': 'application/json' }, 
    timeout: 10000 
}); 
    
    
// Interceptor de Petición: Inyección de Token 
apiClient.interceptors.request.use((config) => { 
    const token = getAuthToken();
    if (token) { 
        config.headers.Authorization = `Bearer ${token}`; 
    }

    return config;
}); 

// Un 401 invalida la sesión en el cliente y notifica a la aplicación.
apiClient.interceptors.response.use( 
    (response) => response, 
    (error) => {
        const requestPath = String(error.config?.url || '').split('?')[0];
        const isPublicAuthRequest = [
            '/api/login',
            '/api/register',
            '/api/logout',
        ].some((path) => requestPath.endsWith(path));

        if (error.response?.status === 401 && !isPublicAuthRequest) {
            clearAuthToken();
            window.dispatchEvent(new Event('auth:expired'));
        }

        return Promise.reject(error);
    }
);