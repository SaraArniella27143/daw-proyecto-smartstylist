export default function OutfitCard({ outfit, onEdit, onDelete }) {
  const garments = [...(outfit.garments || [])].sort(
    (first, second) => Number(second.is_primary) - Number(first.is_primary),
  );

  return (
    <article className="outfit-card">
      <header className="outfit-card-heading">
        <div>
          <span className={`outfit-status ${outfit.is_complete ? 'is-complete' : ''}`}>
            {outfit.is_complete ? 'LOOK COMPLETO' : 'BORRADOR'}
          </span>
          <h2>{outfit.name}</h2>
        </div>
        <div className="outfit-card-actions">
          <button type="button" onClick={() => onEdit(outfit)}>Editar</button>
          <button className="outfit-delete-button" type="button" onClick={() => onDelete(outfit)}>
            Eliminar
          </button>
        </div>
      </header>
      {outfit.description && <p className="outfit-description">{outfit.description}</p>}

      {garments.length ? (
        <ul className="outfit-garment-list">
          {garments.map((garment) => (
            <li className="outfit-garment-item" key={garment.id}>
              <div>
                <strong>{garment.name}</strong>
                <span>
                  {[garment.category?.name, garment.color?.name, garment.style?.name]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
                {garment.note && <p>{garment.note}</p>}
              </div>
              {garment.is_primary && <span className="outfit-primary-badge">Principal</span>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="outfit-no-garments">Todavía no has añadido prendas a este look.</p>
      )}
    </article>
  );
}
