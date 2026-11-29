export default function AuthModeSwitch({ mode, onChange }) {
  const isRegistering = mode === 'register';

  return (
    <div className="auth-switch" role="group" aria-label="Acceso a tu cuenta">
      <button type="button" className={!isRegistering ? 'active' : ''} onClick={() => onChange('login')}>Iniciar sesión</button>
      <button type="button" className={isRegistering ? 'active' : ''} onClick={() => onChange('register')}>Crear cuenta</button>
    </div>
  );
}
