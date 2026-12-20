import { useRef } from 'react';
import useDialogFocus from '../../../shared/hooks/useDialogFocus';

export default function DeleteGarmentDialog({
  garment,
  deleting,
  fallbackFocusRef,
  onCancel,
  onConfirm,
}) {
  const dialogRef = useRef(null);
  useDialogFocus(dialogRef, onCancel, deleting, fallbackFocusRef);

  return (
    <div
      className="wardrobe-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !deleting) onCancel();
      }}
    >
      <section
        ref={dialogRef}
        className="wardrobe-modal wardrobe-confirm-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-garment-title"
        aria-describedby="delete-garment-description"
        tabIndex="-1"
      >
        <span className="wardrobe-confirm-icon" aria-hidden="true">!</span>
        <span className="eyebrow">CONFIRMA LA ACCIÓN</span>
        <h2 id="delete-garment-title">¿Eliminar esta prenda?</h2>
        <p id="delete-garment-description">
          Se eliminará <strong>{garment.name}</strong> de tu armario. Esta acción no se puede deshacer.
        </p>
        <div className="wardrobe-confirm-actions">
          <button className="wardrobe-secondary-button" type="button" onClick={onCancel} disabled={deleting}>
            Cancelar
          </button>
          <button className="wardrobe-danger-button" type="button" onClick={onConfirm} disabled={deleting} aria-busy={deleting}>
            {deleting && <span className="button-spinner" aria-hidden="true" />}
            {deleting ? 'Eliminando…' : 'Sí, eliminar'}
          </button>
        </div>
      </section>
    </div>
  );
}
