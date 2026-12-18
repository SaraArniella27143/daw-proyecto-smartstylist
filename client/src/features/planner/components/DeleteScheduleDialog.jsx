import { useRef } from 'react';
import useDialogFocus from '../../../shared/hooks/useDialogFocus';

export default function DeleteScheduleDialog({
  schedule,
  deleting,
  errorMessage,
  fallbackFocusRef,
  onCancel,
  onConfirm,
}) {
  const dialogRef = useRef(null);
  useDialogFocus(dialogRef, onCancel, deleting, fallbackFocusRef);

  return (
    <div className="planner-modal-backdrop">
      <section
        ref={dialogRef}
        className="planner-modal planner-confirm-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-schedule-title"
        tabIndex="-1"
      >
        <span className="planner-confirm-icon" aria-hidden="true">!</span>
        <span className="eyebrow">CONFIRMA LA ACCIÓN</span>
        <h2 id="delete-schedule-title">¿Eliminar esta planificación?</h2>
        <p>Se quitará de tu agenda el look <strong>{schedule.outfit.name}</strong> del {schedule.scheduled_date}.</p>
        {errorMessage && <p className="planner-form-message" role="alert">{errorMessage}</p>}
        <div className="planner-form-actions">
          <button className="wardrobe-secondary-button" type="button" onClick={onCancel} disabled={deleting}>
            Cancelar
          </button>
          <button className="outfit-danger-button" type="button" onClick={onConfirm} disabled={deleting} aria-busy={deleting}>
            {deleting && <span className="button-spinner" aria-hidden="true" />}
            {deleting ? 'Eliminando…' : 'Sí, eliminar'}
          </button>
        </div>
      </section>
    </div>
  );
}
