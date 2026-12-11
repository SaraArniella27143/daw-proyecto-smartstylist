import { useCallback, useEffect, useRef, useState } from 'react';
import { getCurrentUser } from './authService';
import { clearAuthToken, getAuthToken } from './authToken';
import { getApiErrorMessage } from '../../shared/apiError';
import { useToast } from '../../shared/ToastContext';

export default function useAuthSession() {
  const { notify } = useToast();
  const expiredSessionHandled = useRef(false);
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(() => Boolean(getAuthToken()));
  const [sessionError, setSessionError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const handleExpiredSession = () => {
      if (expiredSessionHandled.current) return;
      expiredSessionHandled.current = true;
      clearAuthToken();
      setUser(null);
      setSessionError('');
      setCheckingSession(false);
      notify('Tu sesión ha caducado. Inicia sesión de nuevo.', 'error');
    };

    window.addEventListener('auth:expired', handleExpiredSession);
    return () => window.removeEventListener('auth:expired', handleExpiredSession);
  }, [notify]);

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

        setSessionError(getApiErrorMessage(error, 'comprobar tu sesión'));
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, [retryCount]);

  const authenticate = useCallback((authenticatedUser) => {
    expiredSessionHandled.current = false;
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
