export default function WelcomeSection({ firstName }) {
  return (
    <div className="welcome-row">
      <div>
        <h1>Buen día, {firstName}<span className="welcome-dot">.</span></h1>
        <p className="welcome-subtitle">Un nuevo día, una nueva oportunidad para ser tú.</p>
      </div>
    </div>
  );
}
