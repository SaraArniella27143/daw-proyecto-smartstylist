import { useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { login, register } from '../authService';
import { setAuthToken } from '../authToken';
import AuthModeSwitch from './AuthModeSwitch';
import { BrandContent } from '../../../shared/components/Brand';
import { getApiErrorMessage, getApiFieldErrors } from '../../../shared/apiError';
import { useToast } from '../../../shared/ToastContext';

export default function AuthForm({ onAuthenticated }) {
  const { notify } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const requestInFlight = useRef(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [message, setMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const isRegistering = location.pathname === '/register';

  const handleModeChange = (nextMode) => {
    if (requestInFlight.current) return;
    setMessage('');
    setFieldErrors({});
    navigate(nextMode === 'register' ? '/register' : '/login', {
      state: location.state,
    });
  };

  const updateField = (field, setter) => (event) => {
    setter(event.target.value);
    setFieldErrors((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (requestInFlight.current) return;
    requestInFlight.current = true;
    setLoading(true);
    setMessage('');
    setFieldErrors({});

    try {
      const credentials = isRegistering
        ? { name, email, password, password_confirmation: confirmation }
        : { email, password };
      const data = isRegistering
        ? await register(credentials)
        : await login(credentials);

      if (typeof data.access_token !== 'string' || !data.user) {
        throw new Error('La respuesta del servidor no contiene una sesión válida.');
      }

      setAuthToken(data.access_token);
      notify(
        isRegistering ? 'Tu cuenta se ha creado correctamente.' : 'Has iniciado sesión correctamente.',
        'success',
      );
      onAuthenticated(data.user);
    } catch (error) {
      const errorMessage = getApiErrorMessage(
        error,
        isRegistering ? 'crear tu cuenta' : 'iniciar sesión',
      );
      setFieldErrors(getApiFieldErrors(error));
      setMessage(errorMessage);
      if (error.response?.status !== 422) {
        notify(errorMessage, 'error');
      }
    } finally {
      requestInFlight.current = false;
      setLoading(false);
    }
  };

  return (
    <div className="auth-form-wrap">
      <div className="mobile-brand brand">
        <BrandContent />
      </div>
      <span className="eyebrow">TU ESTILISTA PERSONAL</span>
      <h2>{isRegistering ? 'Empieza por ti.' : 'Qué gusto verte.'}</h2>
      <p className="auth-intro">{isRegistering ? 'Crea tu cuenta y dale forma a tu estilo.' : 'Entra en tu espacio y encuentra tu próximo look.'}</p>

      <AuthModeSwitch mode={isRegistering ? 'register' : 'login'} onChange={handleModeChange} disabled={loading} />

      <form onSubmit={handleSubmit} className="auth-form" aria-busy={loading}>
        {isRegistering && (
          <label>
            Nombre
            <input
              autoComplete="name"
              value={name}
              onChange={updateField('name', setName)}
              placeholder="¿Cómo te llamas?"
              required
              maxLength={255}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? 'auth-name-error' : undefined}
            />
            {fieldErrors.name && <span className="auth-field-error" id="auth-name-error">{fieldErrors.name[0]}</span>}
          </label>
        )}
        <label>
          Correo electrónico
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={updateField('email', setEmail)}
            placeholder="hola@ejemplo.com"
            required
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'auth-email-error' : undefined}
          />
          {fieldErrors.email && <span className="auth-field-error" id="auth-email-error">{fieldErrors.email[0]}</span>}
        </label>
        <label>
          Contraseña
          <input
            type="password"
            autoComplete={isRegistering ? 'new-password' : 'current-password'}
            value={password}
            onChange={updateField('password', setPassword)}
            placeholder={isRegistering ? 'Mínimo 12 caracteres' : 'Tu contraseña'}
            minLength={isRegistering ? 12 : undefined}
            required
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={fieldErrors.password ? 'auth-password-error' : undefined}
          />
          {fieldErrors.password && <span className="auth-field-error" id="auth-password-error">{fieldErrors.password[0]}</span>}
        </label>
        {isRegistering && (
          <label>
            Repite la contraseña
            <input
              type="password"
              autoComplete="new-password"
              value={confirmation}
              onChange={updateField('password_confirmation', setConfirmation)}
              placeholder="Escríbela de nuevo"
              minLength={12}
              required
              aria-invalid={Boolean(fieldErrors.password_confirmation)}
              aria-describedby={fieldErrors.password_confirmation ? 'auth-confirmation-error' : undefined}
            />
            {fieldErrors.password_confirmation && (
              <span className="auth-field-error" id="auth-confirmation-error">
                {fieldErrors.password_confirmation[0]}
              </span>
            )}
          </label>
        )}
        {message && <p className="auth-error" role="alert">{message}</p>}
        <button className="primary-button auth-submit" type="submit" disabled={loading} aria-busy={loading}>
          {loading ? 'Un momento...' : isRegistering ? 'Crear cuenta' : 'Acceder'}
          {loading && <span className="button-spinner" aria-hidden="true" />}
          <span className="auth-submit-icon" aria-hidden="true">
            {isRegistering ? (
              <svg viewBox="0 0 24 24">
                <circle cx="9" cy="7" r="4" />
                <path d="M3 21v-1a6 6 0 0 1 12 0v1" />
                <path d="M19 8v6M16 11h6" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24">
                <circle cx="8" cy="16" r="4" />
                <path d="m11 13 8-8 3 3-2 2 2 2-3 3-2-2-3 3" />
              </svg>
            )}
          </span>
        </button>
      </form>
      <p className="auth-footnote">Al continuar, tu espacio personal estará protegido.</p>
    </div>
  );
}
