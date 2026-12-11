export default function AuthModeSwitch({ mode, onChange, disabled }) {
  const isRegistering = mode === 'register';

  return (
    <div className="auth-switch" role="group" aria-label="Acceso a tu cuenta">
      <button type="button" className={!isRegistering ? 'active' : ''} onClick={() => onChange('login')} disabled={disabled} aria-pressed={!isRegistering}>Iniciar sesión</button>
      <button type="button" className={isRegistering ? 'active' : ''} onClick={() => onChange('register')} disabled={disabled} aria-pressed={isRegistering}>Crear cuenta</button>
    </div>
  );
}
