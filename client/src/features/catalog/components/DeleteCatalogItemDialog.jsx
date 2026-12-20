import { useRef } from 'react';
import useDialogFocus from '../../../shared/hooks/useDialogFocus';

export default function DeleteCatalogItemDialog({
  item,
  typeLabel,
  deleting,
  fallbackFocusRef,
  onCancel,
  onConfirm,
}) {
  const dialogRef = useRef(null);
  useDialogFocus(dialogRef, onCancel, deleting, fallbackFocusRef);

  return (
    <div
      className="catalog-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !deleting) onCancel();
      }}
    >
      <section
        ref={dialogRef}
        className="catalog-modal catalog-confirm-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="catalog-delete-title"
        aria-describedby="catalog-delete-description"
        tabIndex="-1"
      >
        <span className="wardrobe-confirm-icon" aria-hidden="true">!</span>
        <span className="eyebrow">CONFIRMA LA ACCIÓN</span>
        <h2 id="catalog-delete-title">¿Eliminar este {typeLabel}?</h2>
        <p id="catalog-delete-description">
          Se eliminará <strong>{item.name}</strong> del catálogo. No se podrá eliminar si está asociado a prendas.
        </p>
        <div className="catalog-form-actions">
          <button className="wardrobe-secondary-button" type="button" onClick={onCancel} disabled={deleting}>
            Cancelar
          </button>
          <button
            className="wardrobe-danger-button"
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            aria-busy={deleting}
          >
            {deleting && <span className="button-spinner" aria-hidden="true" />}
            {deleting ? 'Eliminando…' : 'Sí, eliminar'}
          </button>
        </div>
      </section>
    </div>
  );
}
