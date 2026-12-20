import { useEffect, useState } from 'react';
import { getPlannerErrorMessage, getScheduleForDate } from '../../planner/plannerService';
import './TodayLookPanel.css';

function getLocalDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDate(date, options) {
  return new Intl.DateTimeFormat('es-ES', {
    ...options,
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
}

export default function TodayLookPanel({ onNavigate }) {
  const today = getLocalDate();
  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    getScheduleForDate(today)
      .then((result) => {
        if (active) setSchedule(result);
      })
      .catch((error) => {
        if (active) setErrorMessage(getPlannerErrorMessage(error, 'cargar tu look de hoy'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [retryCount, today]);

  const garments = schedule?.outfit.garments || [];
  const dayNumber = formatDate(today, { day: 'numeric' });
  const monthName = formatDate(today, { month: 'long', year: 'numeric' });

  return (
    <section
      className={`today-look-panel ${schedule ? 'has-schedule' : 'is-empty'}`}
      aria-label="Look de hoy"
      aria-busy={loading}
    >
      <div className="today-look-copy">
        <span className="today-look-label">
          <span aria-hidden="true" />
          {schedule ? 'LOOK PLANIFICADO PARA HOY' : 'TU AGENDA DE HOY'}
        </span>
        <time className="today-look-date" dateTime={today}>
          {formatDate(today, { dateStyle: 'full' })}
        </time>

        {loading ? (
          <div className="today-look-loading" role="status">
            <span className="sr-only">Buscando tu look de hoy…</span>
            <span />
            <span />
            <span />
          </div>
        ) : errorMessage ? (
          <div className="today-look-error">
            <h2>No pudimos consultar tu agenda.</h2>
            <p role="alert">{errorMessage}</p>
            <button
              className="today-look-button"
              type="button"
              onClick={() => {
                setErrorMessage('');
                setSchedule(null);
                setLoading(true);
                setRetryCount((count) => count + 1);
              }}
            >
              Reintentar
            </button>
          </div>
        ) : schedule ? (
          <>
            <h2>{schedule.outfit.name}</h2>
            <p className="today-look-description">
              {schedule.outfit.description || 'Tu look para hoy ya está listo.'}
            </p>
            {garments.length > 0 && (
              <ul className="today-garment-list" aria-label="Prendas del look">
                {garments.map((garment) => (
                  <li key={garment.id}>
                    <span className="today-garment-mark" aria-hidden="true">
                      {garment.is_primary ? '✳' : '◇'}
                    </span>
                    <span className="today-garment-details">
                      <strong>{garment.name}</strong>
                      <span>
                        {[garment.category?.name, garment.color?.name, garment.style?.name]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    </span>
                    {garment.is_primary && <span className="today-primary-label">Principal</span>}
                  </li>
                ))}
              </ul>
            )}
            <button
              className="today-look-button"
              type="button"
              onClick={() => onNavigate('Planificador')}
            >
              Ver mi agenda <span aria-hidden="true">↗</span>
            </button>
          </>
        ) : (
          <>
            <h2>Hoy aún está por combinar.</h2>
            <p className="today-look-description">
              Todavía no tienes un look planificado. Elige uno de tus favoritos y deja que tu día empiece con estilo.
            </p>
            <button
              className="today-look-button"
              type="button"
              onClick={() => onNavigate('Planificador')}
            >
              Planificar mi look <span aria-hidden="true">↗</span>
            </button>
          </>
        )}
      </div>

      <div className="today-look-visual" aria-hidden="true">
        <span className="today-visual-label">SMARTSTYLIST <span>—</span> TODAY</span>
        <div className="today-visual-orbit" />
        {schedule ? (
          <div className="today-visual-stack">
            {garments.slice(0, 3).map((garment, index) => (
              <div className={`today-visual-garment garment-position-${index + 1}`} key={garment.id}>
                <span>{garment.is_primary ? '✳' : '◇'}</span>
                <strong>{garment.name}</strong>
              </div>
            ))}
            {garments.length > 3 && (
              <span className="today-visual-more">+{garments.length - 3} prendas</span>
            )}
          </div>
        ) : (
          <div className="today-date-art">
            <span>HOY</span>
            <strong>{dayNumber}</strong>
            <span>{monthName}</span>
          </div>
        )}
        <span className="today-visual-sparkle sparkle-one">✳</span>
        <span className="today-visual-sparkle sparkle-two">✦</span>
        <span className="today-visual-footer">
          {schedule ? `${garments.length} ${garments.length === 1 ? 'PRENDA' : 'PRENDAS'} EN TU LOOK` : 'TU LOOK EMPIEZA AQUÍ'}
        </span>
      </div>
    </section>
  );
}
