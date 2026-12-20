import './ComingSoon.css';

export default function ComingSoon({ activePage, navigation, onGoHome }) {
  const icon = navigation.find((item) => item.label === activePage)?.icon;

  return (
    <section className="coming-soon">
      <span className="coming-icon" aria-hidden="true">{icon}</span>
      <span className="eyebrow">ESTAMOS PREPARANDO ALGO BONITO</span>
      <h1>{activePage}<span className="welcome-dot">.</span></h1>
      <p>Esta sección estará disponible muy pronto. Mientras tanto, disfruta de tu selección de hoy.</p>
      <button className="primary-button" type="button" onClick={onGoHome}>Volver al inicio <span aria-hidden="true">↗</span></button>
    </section>
  );
}
