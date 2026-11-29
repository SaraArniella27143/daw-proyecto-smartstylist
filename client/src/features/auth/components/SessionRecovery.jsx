export default function SessionRecovery({ message, onRetry, onContinueWithoutSession }) {
  return (
    <main className="session-recovery">
      <span className="eyebrow">TU ESPACIO PERSONAL</span>
      <h1>No pudimos comprobar tu sesión.</h1>
      <p role="alert">{message}</p>
      <div className="session-recovery-actions">
        <button className="primary-button" type="button" onClick={onRetry}>Reintentar</button>
        <button className="session-recovery-link" type="button" onClick={onContinueWithoutSession}>Volver al acceso</button>
      </div>
    </main>
  );
}
