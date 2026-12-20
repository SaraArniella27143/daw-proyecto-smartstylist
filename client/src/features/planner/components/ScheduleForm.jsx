import { useRef, useState } from 'react';
import useDialogFocus from '../../../shared/hooks/useDialogFocus';

export default function ScheduleForm({
  schedule,
  outfits,
  errors,
  message,
  saving,
  fallbackFocusRef,
  onSubmit,
  onCancel,
}) {
  const dialogRef = useRef(null);
  const [outfitId, setOutfitId] = useState(schedule ? String(schedule.outfit.id) : '');
  const [scheduledDate, setScheduledDate] = useState(schedule?.scheduled_date || '');
  const isEditing = Boolean(schedule);

  useDialogFocus(dialogRef, onCancel, saving, fallbackFocusRef);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({
      outfit_id: Number(outfitId),
      scheduled_date: scheduledDate,
    });
  };

  return (
    <div className="planner-modal-backdrop">
      <section
        ref={dialogRef}
        className="planner-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="schedule-form-title"
        tabIndex="-1"
      >
        <div className="planner-modal-heading">
          <div>
            <span className="eyebrow">{isEditing ? 'AJUSTA TU AGENDA' : 'ORGANIZA TU LOOK'}</span>
            <h2 id="schedule-form-title">{isEditing ? 'Editar planificación' : 'Nueva planificación'}</h2>
          </div>
          <button
            className="planner-close-button"
            type="button"
            onClick={onCancel}
            disabled={saving}
            aria-label="Cerrar formulario"
          >
            ×
          </button>
        </div>

        {message && <p className="planner-form-message" role="alert">{message}</p>}

        <form className="planner-form" onSubmit={handleSubmit} aria-busy={saving}>
          <label className="planner-field" htmlFor="schedule-outfit">
            Look
            <select
              id="schedule-outfit"
              data-dialog-autofocus
              value={outfitId}
              onChange={(event) => setOutfitId(event.target.value)}
              required
              aria-invalid={Boolean(errors.outfit_id)}
              aria-describedby={errors.outfit_id ? 'schedule-outfit-error' : undefined}
            >
              <option value="">Selecciona un look completo</option>
              {outfits.map((outfit) => (
                <option key={outfit.id} value={outfit.id}>{outfit.name}</option>
              ))}
            </select>
            {errors.outfit_id && (
              <span className="planner-field-error" id="schedule-outfit-error">
                {errors.outfit_id[0]}
              </span>
            )}
            {!outfits.length && (
              <span className="planner-field-hint">
                Necesitas un look completo con una prenda principal para planificarlo.
              </span>
            )}
          </label>

          <label className="planner-field" htmlFor="schedule-date">
            Fecha
            <input
              id="schedule-date"
              type="date"
              value={scheduledDate}
              onChange={(event) => setScheduledDate(event.target.value)}
              required
              aria-invalid={Boolean(errors.scheduled_date)}
              aria-describedby={errors.scheduled_date ? 'schedule-date-error' : undefined}
            />
            {errors.scheduled_date && (
              <span className="planner-field-error" id="schedule-date-error">
                {errors.scheduled_date[0]}
              </span>
            )}
          </label>

          <div className="planner-form-actions">
            <button className="wardrobe-secondary-button" type="button" onClick={onCancel} disabled={saving}>
              Cancelar
            </button>
            <button className="primary-button" type="submit" disabled={saving || !outfits.length} aria-busy={saving}>
              {saving && <span className="button-spinner" aria-hidden="true" />}
              {saving ? 'Guardando…' : isEditing ? 'Guardar cambios' : 'Planificar look'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
