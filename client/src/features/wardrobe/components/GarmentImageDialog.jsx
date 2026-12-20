import { useEffect, useRef } from 'react';
import useDialogFocus from '../../../shared/hooks/useDialogFocus';

export default function GarmentImageDialog({ garment, imageUrl, onClose }) {
  const dialogRef = useRef(null);
  useDialogFocus(dialogRef, onClose, false);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <div
      className="garment-image-lightbox-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="garment-image-lightbox"
        role="dialog"
        aria-modal="true"
        aria-labelledby="garment-image-title"
        tabIndex="-1"
      >
        <header className="garment-image-lightbox-heading">
          <h2 id="garment-image-title">{garment.name}</h2>
          <button
            className="wardrobe-close-button"
            type="button"
            onClick={onClose}
            aria-label="Cerrar foto"
          >
            ×
          </button>
        </header>
        <div className="garment-image-lightbox-content">
          <img className="garment-image" src={imageUrl} alt={garment.name} />
        </div>
      </section>
    </div>
  );
}
