import { useEffect } from 'react';

export default function DeleteGarmentDialog({ garment, deleting, onCancel, onConfirm }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !deleting) {
        onCancel();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [deleting, onCancel]);

  return (
    <div
      className="wardrobe-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !deleting) onCancel();
      }}
    >
      <section
        className="wardrobe-modal wardrobe-confirm-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-garment-title"
        aria-describedby="delete-garment-description"
      >
        <span className="wardrobe-confirm-icon" aria-hidden="true">!</span>
        <span className="eyebrow">CONFIRMA LA ACCIÓN</span>
        <h2 id="delete-garment-title">¿Eliminar esta prenda?</h2>
        <p id="delete-garment-description">
          Se eliminará <strong>{garment.name}</strong> de tu armario. Esta acción no se puede deshacer.
        </p>
        <div className="wardrobe-confirm-actions">
          <button className="wardrobe-secondary-button" type="button" onClick={onCancel} disabled={deleting} autoFocus>
            Cancelar
          </button>
          <button className="wardrobe-danger-button" type="button" onClick={onConfirm} disabled={deleting}>
            {deleting ? 'Eliminando…' : 'Sí, eliminar'}
          </button>
        </div>
      </section>
    </div>
  );
}
