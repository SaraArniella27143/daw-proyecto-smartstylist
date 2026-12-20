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
        if (active) {
          expiredSessionHandled.current = false;
          setSessionError('');
          setUser(currentUser);
        }
      })
      .catch((error) => {
        if (!active) return;

        const status = error.response?.status;
        const requestUrl = String(error.config?.url || '').split('?')[0];
        const isExpiredOrRefreshFailed =
          status === 401 ||
          requestUrl.endsWith('/refresh') ||
          expiredSessionHandled.current;

        if (isExpiredOrRefreshFailed) {
          clearAuthToken();
          setUser(null);
          setSessionError('');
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

    expiredSessionHandled.current = false;
    setCheckingSession(true);
    setSessionError('');
    setRetryCount((count) => count + 1);
  }, []);

  const continueWithoutSession = useCallback(() => {
    expiredSessionHandled.current = false;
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
