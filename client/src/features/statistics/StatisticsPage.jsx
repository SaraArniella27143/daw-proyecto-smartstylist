import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUsageStatistics, getUsageStatisticsErrorMessage } from './statisticsService';
import './statistics.css';

function UsageCount({ count }) {
  return <span>{count} {count === 1 ? 'planificación' : 'planificaciones'}</span>;
}

function GarmentUsageSection({ title, items, emptyMessage }) {
  return (
    <section className="usage-panel">
      <h2>{title}</h2>
      {items.length ? (
        <ul className="usage-garment-list">
          {items.map(({ garment, usage_count: usageCount }) => (
            <li key={garment.id}>
              <div>
                <strong>{garment.name}</strong>
                <span>
                  {[garment.category?.name, garment.color?.name, garment.style?.name]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </div>
              <UsageCount count={usageCount} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="usage-empty-note">{emptyMessage}</p>
      )}
    </section>
  );
}

export default function StatisticsPage() {
  const navigate = useNavigate();
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    getUsageStatistics()
      .then((result) => {
        if (active) setStatistics(result);
      })
      .catch((error) => {
        if (active) setErrorMessage(getUsageStatisticsErrorMessage(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [retryCount]);

  const retryLoading = () => {
    setErrorMessage('');
    setLoading(true);
    setRetryCount((count) => count + 1);
  };

  if (loading) {
    return (
      <section className="dashboard-content statistics-content usage-loading" aria-busy="true">
        <p className="sr-only" role="status">Cargando tus estadísticas…</p>
        <header className="usage-heading" aria-hidden="true">
          <span />
          <span />
          <span />
        </header>
        <div className="usage-skeleton-grid">
          <span />
          <span />
          <span />
        </div>
      </section>
    );
  }

  if (errorMessage) {
    return (
      <section className="usage-page-state">
        <span className="eyebrow">TUS LOOKS, EN PERSPECTIVA</span>
        <h1>No se pudieron cargar las estadísticas.</h1>
        <p role="alert">{errorMessage}</p>
        <button className="primary-button" type="button" onClick={retryLoading}>Reintentar</button>
      </section>
    );
  }

  if (!statistics.total_uses) {
    return (
      <section className="dashboard-content statistics-content">
        <header className="usage-page-heading">
          <div>
            <span className="eyebrow">TUS LOOKS, EN PERSPECTIVA</span>
            <h1>Estadísticas<span className="welcome-dot">.</span></h1>
            <p>Descubre qué prendas y combinaciones aparecen en tus planificaciones hasta hoy.</p>
          </div>
        </header>
        <div className="usage-empty-state">
          <span aria-hidden="true">✳</span>
          <h2>Aún no hay looks planificados hasta hoy</h2>
          <p>Las planificaciones futuras aparecerán aquí cuando llegue su fecha.</p>
          <button className="primary-button" type="button" onClick={() => navigate('/planificador')}>
            Ir al Planificador <span aria-hidden="true">↗</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="dashboard-content statistics-content">
      <header className="usage-page-heading">
        <div>
          <span className="eyebrow">TUS LOOKS, EN PERSPECTIVA</span>
          <h1>Estadísticas<span className="welcome-dot">.</span></h1>
          <p>Un resumen de tus looks planificados hasta hoy y las prendas que más aparecen.</p>
        </div>
      </header>

      <div className="usage-summary">
        <article className="usage-total-card">
          <span className="usage-card-label">LOOKS PLANIFICADOS HASTA HOY</span>
          <strong>{statistics.total_uses}</strong>
          <span>{statistics.total_uses === 1 ? 'look planificado' : 'looks planificados'}</span>
        </article>
        <article className="usage-highlight-card">
          <span aria-hidden="true">✳</span>
          <div>
            <span className="usage-card-label">MÁS USADA</span>
            <strong>{statistics.most_used_garments[0]?.garment.name || 'Sin datos'}</strong>
            {statistics.most_used_garments[0] && (
              <UsageCount count={statistics.most_used_garments[0].usage_count} />
            )}
          </div>
        </article>
        <article className="usage-highlight-card">
          <span aria-hidden="true">◇</span>
          <div>
            <span className="usage-card-label">MENOS USADA</span>
            <strong>{statistics.least_used_garments[0]?.garment.name || 'Sin datos'}</strong>
            {statistics.least_used_garments[0] && (
              <UsageCount count={statistics.least_used_garments[0].usage_count} />
            )}
          </div>
        </article>
      </div>

      <div className="usage-panels">
        <GarmentUsageSection
          title="Prendas más usadas"
          items={statistics.most_used_garments}
          emptyMessage="Todavía no hay prendas en las planificaciones de hoy o anteriores."
        />
        <GarmentUsageSection
          title="Prendas menos usadas"
          items={statistics.least_used_garments}
          emptyMessage="No hay prendas planificadas."
        />
      </div>

      <section className="usage-panel usage-combinations">
        <div className="usage-section-heading">
          <h2>Combinaciones frecuentes</h2>
          <span>{statistics.frequent_combinations.length}</span>
        </div>
        {statistics.frequent_combinations.length ? (
          <ul className="usage-combination-list">
            {statistics.frequent_combinations.map((combination) => (
              <li key={combination.garments.map((garment) => garment.id).join('-')}>
                <div>
                  <strong>{combination.garments.map((garment) => garment.name).join(' · ')}</strong>
                  <span>{combination.outfits.map((outfit) => outfit.name).join(', ')}</span>
                </div>
                <UsageCount count={combination.usage_count} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="usage-empty-note">Todavía no hay combinaciones planificadas hasta hoy.</p>
        )}
      </section>
    </section>
  );
}
