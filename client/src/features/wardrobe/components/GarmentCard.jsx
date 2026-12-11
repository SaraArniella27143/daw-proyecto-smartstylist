import GarmentImage from './GarmentImage';

const seasonLabels = {
  spring: 'Primavera',
  summer: 'Verano',
  autumn: 'Otoño',
  winter: 'Invierno',
  year_round: 'Todo el año',
};

export default function GarmentCard({ garment, onEdit, onDelete, onImageClick, deleting }) {
  return (
    <article className="garment-card">
      <div className="garment-card-image">
        <GarmentImage garment={garment} onImageClick={onImageClick} />
        <span className="garment-category-tag">{garment.category?.name || 'Sin categoría'}</span>
      </div>
      <div className="garment-card-body">
        <h3>{garment.name}</h3>
        <div className="garment-card-details">
          <span className="garment-color">
            <span
              className="garment-color-swatch"
              style={{ '--swatch-color': garment.color?.hex_code || '#e9dfd6' }}
              aria-hidden="true"
            />
            {garment.color?.name || 'Sin color'}
          </span>
          <span>{seasonLabels[garment.season] || garment.season}</span>
        </div>
        {garment.style?.name && <p className="garment-style-label">{garment.style.name}</p>}
        <div className="garment-card-actions">
          <button type="button" onClick={() => onEdit(garment)} disabled={deleting}>Editar</button>
          <button type="button" className="garment-delete-button" onClick={() => onDelete(garment)} disabled={deleting}>
            {deleting ? 'Eliminando…' : 'Eliminar'}
          </button>
        </div>
      </div>
    </article>
  );
}
