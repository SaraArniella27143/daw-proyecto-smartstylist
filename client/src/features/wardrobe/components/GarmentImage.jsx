import { useEffect, useState } from 'react';
import { getGarmentImage } from '../wardrobeService';

export default function GarmentImage({ garment }) {
  const [imageState, setImageState] = useState({ key: '', url: '', failed: false });
  const imageKey = `${garment.id}:${garment.image_url || ''}:${garment.updated_at || ''}`;

  useEffect(() => {
    if (!garment.image_url) {
      return undefined;
    }

    const controller = new AbortController();
    let active = true;
    let objectUrl = '';

    getGarmentImage(garment.id, controller.signal)
      .then((blob) => {
        if (active) {
          objectUrl = URL.createObjectURL(blob);
          setImageState({ key: imageKey, url: objectUrl, failed: false });
        }
      })
      .catch(() => {
        if (active) {
          setImageState({ key: imageKey, url: '', failed: true });
        }
      });

    return () => {
      active = false;
      controller.abort();
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [garment.id, garment.image_url, garment.updated_at, imageKey]);

  const currentImage = imageState.key === imageKey ? imageState.url : '';
  const imageFailed = imageState.key === imageKey && imageState.failed;

  if (imageFailed) {
    return <div className="garment-image-placeholder" aria-label="Imagen no disponible">◇</div>;
  }

  if (!currentImage) {
    return (
      <div className="garment-image-placeholder" aria-label={garment.image_url ? 'Cargando imagen' : 'Sin imagen'}>
        {garment.image_url ? <span className="wardrobe-spinner" /> : '◇'}
      </div>
    );
  }

  return <img className="garment-image" src={currentImage} alt={garment.name} />;
}
