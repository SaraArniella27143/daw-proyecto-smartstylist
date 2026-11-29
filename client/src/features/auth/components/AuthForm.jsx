import { useState } from 'react';
import { login, register } from '../authService';
import { setAuthToken } from '../authToken';
import AuthModeSwitch from './AuthModeSwitch';
import { BrandContent } from '../../../shared/components/Brand';

export default function AuthForm({ onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const isRegistering = mode === 'register';

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    setMessage('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');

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
      onAuthenticated(data.user);
    } catch (error) {
      const validationErrors = error.response?.data?.errors;
      const validationMessage = validationErrors
        ? Object.values(validationErrors).flat()[0]
        : null;
      setMessage(validationMessage || error.response?.data?.detail || error.response?.data?.message || error.message || 'No se pudo completar la solicitud. Comprueba los datos e inténtalo de nuevo.');
    } finally {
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

      <AuthModeSwitch mode={mode} onChange={handleModeChange} />

      <form onSubmit={handleSubmit} className="auth-form">
        {isRegistering && (
          <label>
            Nombre
            <input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="¿Cómo te llamas?" required maxLength={255} />
          </label>
        )}
        <label>
          Correo electrónico
          <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="hola@ejemplo.com" required />
        </label>
        <label>
          Contraseña
          <input type="password" autoComplete={isRegistering ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isRegistering ? 'Mínimo 12 caracteres' : 'Tu contraseña'} minLength={isRegistering ? 12 : undefined} required />
        </label>
        {isRegistering && (
          <label>
            Repite la contraseña
            <input type="password" autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} placeholder="Escríbela de nuevo" minLength={12} required />
          </label>
        )}
        {message && <p className="auth-error" role="alert">{message}</p>}
        <button className="primary-button auth-submit" type="submit" disabled={loading}>
          {loading ? 'Un momento...' : isRegistering ? 'Crear cuenta' : 'Acceder'}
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
