import { useRef } from 'react';
import useDialogFocus from '../../../shared/hooks/useDialogFocus';

export default function DeleteOutfitDialog({
  outfit,
  deleting,
  fallbackFocusRef,
  onCancel,
  onConfirm,
}) {
  const dialogRef = useRef(null);
  useDialogFocus(dialogRef, onCancel, deleting, fallbackFocusRef);

  return (
    <div className="outfit-modal-backdrop">
      <section
        ref={dialogRef}
        className="outfit-modal outfit-confirm-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-outfit-title"
        tabIndex="-1"
      >
        <span className="outfit-confirm-icon" aria-hidden="true">!</span>
        <span className="eyebrow">CONFIRMA LA ACCIÓN</span>
        <h2 id="delete-outfit-title">¿Eliminar este look?</h2>
        <p>Se eliminará <strong>{outfit.name}</strong> y su composición. No se pueden deshacer los cambios.</p>
        <div className="outfit-confirm-actions">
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
