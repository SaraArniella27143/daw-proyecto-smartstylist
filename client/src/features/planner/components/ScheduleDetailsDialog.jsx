import { useEffect, useRef, useState } from 'react';
import useDialogFocus from '../../../shared/hooks/useDialogFocus';
import { getPlannerErrorMessage, getSchedule } from '../plannerService';

function formatScheduledDate(date) {
  return new Intl.DateTimeFormat('es-ES', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
}

export default function ScheduleDetailsDialog({ schedule, fallbackFocusRef, onClose }) {
  const dialogRef = useRef(null);
  const [details, setDetails] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useDialogFocus(dialogRef, onClose, false, fallbackFocusRef);

  useEffect(() => {
    let active = true;

    getSchedule(schedule.id)
      .then((result) => {
        if (active) setDetails(result);
      })
      .catch((error) => {
        if (active) setErrorMessage(getPlannerErrorMessage(error, 'consultar la planificación'));
      });

    return () => {
      active = false;
    };
  }, [schedule.id, retryCount]);

  return (
    <div className="planner-modal-backdrop">
      <section
        ref={dialogRef}
        className="planner-modal planner-details-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="schedule-details-title"
        aria-busy={!details && !errorMessage}
        tabIndex="-1"
      >
        <div className="planner-modal-heading">
          <div>
            <span className="eyebrow">DETALLES DE TU AGENDA</span>
            <h2 id="schedule-details-title">Planificación</h2>
          </div>
          <button className="planner-close-button" type="button" onClick={onClose} aria-label="Cerrar detalles">
            ×
          </button>
        </div>

        {!details && !errorMessage && (
          <p className="planner-details-status" role="status">Cargando los detalles…</p>
        )}
        {errorMessage && (
          <div className="planner-inline-error">
            <p role="alert">{errorMessage}</p>
            <button
              className="planner-link-button"
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
            >
              Reintentar
            </button>
          </div>
        )}
        {details && (
          <div className="planner-details-content">
            <p className="planner-details-date">{formatScheduledDate(details.scheduled_date)}</p>
            <h3>{details.outfit.name}</h3>
            {details.outfit.description && <p>{details.outfit.description}</p>}
            {details.outfit.garments?.length > 0 ? (
              <ul className="planner-garment-list">
                {details.outfit.garments.map((garment) => (
                  <li key={garment.id}>
                    <span>{garment.name}</span>
                    <span>
                      {[garment.category?.name, garment.color?.name, garment.style?.name]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                    {garment.is_primary && <strong>Principal</strong>}
                  </li>
                ))}
              </ul>
            ) : (
              <p>Este look no tiene prendas asociadas.</p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
