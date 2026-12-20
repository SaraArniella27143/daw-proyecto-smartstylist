import { Link } from 'react-router-dom';
import '../../auth/forbidden.css';

export default function NotFoundPage() {
  return (
    <section className="forbidden-page" aria-labelledby="not-found-title">
      <div className="forbidden-card">
        <span className="forbidden-code" aria-hidden="true">404</span>
        <span className="forbidden-eyebrow">PÁGINA NO ENCONTRADA</span>
        <h1 id="not-found-title">No encontramos esa página.</h1>
        <p>Es posible que el enlace esté roto o que la página se haya movido.</p>
        <Link className="forbidden-button" to="/">Volver al inicio</Link>
      </div>
    </section>
  );
}
