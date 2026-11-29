import { useCallback, useEffect, useState } from 'react';
import { getCurrentUser } from './authService';
import { clearAuthToken, getAuthToken } from './authToken';

export default function useAuthSession() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(() => Boolean(getAuthToken()));
  const [sessionError, setSessionError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const handleExpiredSession = () => {
      clearAuthToken();
      setUser(null);
      setSessionError('');
      setCheckingSession(false);
    };

    window.addEventListener('auth:expired', handleExpiredSession);
    return () => window.removeEventListener('auth:expired', handleExpiredSession);
  }, []);

  useEffect(() => {
    if (!getAuthToken()) {
      return undefined;
    }

    let active = true;

    getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch((error) => {
        if (!active) return;

        if (error.response?.status === 401) {
          clearAuthToken();
          setUser(null);
          return;
        }

        setSessionError('No se pudo comprobar tu sesión. Revisa la conexión con el servidor e inténtalo de nuevo.');
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, [retryCount]);

  const authenticate = useCallback((authenticatedUser) => {
    setSessionError('');
    setUser(authenticatedUser);
    setCheckingSession(false);
  }, []);

  const retrySession = useCallback(() => {
    if (!getAuthToken()) {
      setCheckingSession(false);
      return;
    }

    setCheckingSession(true);
    setSessionError('');
    setRetryCount((count) => count + 1);
  }, []);

  const continueWithoutSession = useCallback(() => {
    clearAuthToken();
    setSessionError('');
    setUser(null);
    setCheckingSession(false);
  }, []);

  const endSession = useCallback(() => {
    setUser(null);
  }, []);

  return {
    user,
    checkingSession,
    sessionError,
    authenticate,
    retrySession,
    continueWithoutSession,
    endSession,
  };
}
