import { useRef, useState } from 'react';
import GarmentImage from './GarmentImage';
import useDialogFocus from '../../../shared/hooks/useDialogFocus';

const seasons = [
  { value: 'spring', label: 'Primavera' },
  { value: 'summer', label: 'Verano' },
  { value: 'autumn', label: 'Otoño' },
  { value: 'winter', label: 'Invierno' },
  { value: 'year_round', label: 'Todo el año' },
];

function createInitialValues(garment) {
  return {
    name: garment?.name || '',
    category_id: garment?.category_id ? String(garment.category_id) : '',
    color_id: garment?.color_id ? String(garment.color_id) : '',
    style_id: garment?.style_id ? String(garment.style_id) : '',
    season: garment?.season || 'year_round',
  };
}

export default function GarmentForm({
  garment,
  categories,
  colors,
  styles,
  errors,
  message,
  saving,
  fallbackFocusRef,
  onSubmit,
  onCancel,
}) {
  const dialogRef = useRef(null);
  const [values, setValues] = useState(() => createInitialValues(garment));
  const [image, setImage] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const isEditing = Boolean(garment);
  useDialogFocus(dialogRef, onCancel, saving, fallbackFocusRef);

  const updateValue = (event) => {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({ ...values, image, removeImage });
  };

  const fieldError = (name) => errors[name]?.[0];

  return (
    <div className="wardrobe-modal-backdrop">
      <section
        ref={dialogRef}
        className="wardrobe-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="garment-form-title"
        tabIndex="-1"
      >
        <div className="wardrobe-modal-heading">
          <div>
            <span className="eyebrow">{isEditing ? 'ACTUALIZA TU ARMARIO' : 'AÑADE UNA PRENDA'}</span>
            <h2 id="garment-form-title">{isEditing ? 'Editar prenda' : 'Nueva prenda'}</h2>
          </div>
          <button className="wardrobe-close-button" type="button" onClick={onCancel} disabled={saving} aria-label="Cerrar formulario">×</button>
        </div>

        {message && <p className="wardrobe-form-message" role="alert">{message}</p>}

        <form className="garment-form" onSubmit={handleSubmit} noValidate aria-busy={saving}>
          <label className="garment-field garment-field-wide" htmlFor="garment-name">
            Nombre
            <input
              id="garment-name"
              name="name"
              value={values.name}
              onChange={updateValue}
              maxLength={120}
              required
              data-dialog-autofocus
              aria-invalid={Boolean(fieldError('name'))}
              aria-describedby={fieldError('name') ? 'garment-name-error' : undefined}
            />
            {fieldError('name') && <span className="garment-field-error" id="garment-name-error">{fieldError('name')}</span>}
          </label>

          <label className="garment-field" htmlFor="garment-category">
            Categoría
            <select
              id="garment-category"
              name="category_id"
              value={values.category_id}
              onChange={updateValue}
              required
              aria-invalid={Boolean(fieldError('category_id'))}
              aria-describedby={fieldError('category_id') ? 'garment-category-error' : undefined}
            >
              <option value="">Elige una categoría</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
            {fieldError('category_id') && <span className="garment-field-error" id="garment-category-error">{fieldError('category_id')}</span>}
          </label>

          <label className="garment-field" htmlFor="garment-color">
            Color
            <select
              id="garment-color"
              name="color_id"
              value={values.color_id}
              onChange={updateValue}
              required
              aria-invalid={Boolean(fieldError('color_id'))}
              aria-describedby={fieldError('color_id') ? 'garment-color-error' : undefined}
            >
              <option value="">Elige un color</option>
              {colors.map((color) => <option key={color.id} value={color.id}>{color.name}</option>)}
            </select>
            {fieldError('color_id') && <span className="garment-field-error" id="garment-color-error">{fieldError('color_id')}</span>}
          </label>

          <label className="garment-field" htmlFor="garment-style">
            <span className="garment-field-label">
              Estilo <span className="garment-optional">(opcional)</span>
            </span>
            <select
              id="garment-style"
              name="style_id"
              value={values.style_id}
              onChange={updateValue}
              aria-invalid={Boolean(fieldError('style_id'))}
              aria-describedby={fieldError('style_id') ? 'garment-style-error' : undefined}
            >
              <option value="">Sin estilo</option>
              {styles.map((style) => <option key={style.id} value={style.id}>{style.name}</option>)}
            </select>
            {fieldError('style_id') && <span className="garment-field-error" id="garment-style-error">{fieldError('style_id')}</span>}
          </label>

          <label className="garment-field" htmlFor="garment-season">
            Temporada
            <select
              id="garment-season"
              name="season"
              value={values.season}
              onChange={updateValue}
              required
              aria-invalid={Boolean(fieldError('season'))}
              aria-describedby={fieldError('season') ? 'garment-season-error' : undefined}
            >
              {seasons.map((season) => <option key={season.value} value={season.value}>{season.label}</option>)}
            </select>
            {fieldError('season') && <span className="garment-field-error" id="garment-season-error">{fieldError('season')}</span>}
          </label>

          <label className="garment-field garment-field-wide" htmlFor="garment-image">
            Imagen <span className="garment-optional">JPG, PNG o WebP · máximo 5 MB</span>
            <input
              id="garment-image"
              name="image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => {
                setImage(event.target.files?.[0] || null);
                setRemoveImage(false);
              }}
              aria-invalid={Boolean(fieldError('image'))}
              aria-describedby={fieldError('image') ? 'garment-image-error' : undefined}
            />
            {fieldError('image') && <span className="garment-field-error" id="garment-image-error">{fieldError('image')}</span>}
            {image && <span className="garment-field-hint">Imagen seleccionada: {image.name}</span>}
            {isEditing && garment.image_url && !image && (
              <>
                <div className="garment-current-image"><GarmentImage garment={garment} /></div>
                <span className="garment-field-hint">
                  {removeImage ? 'Se eliminará la imagen actual.' : 'Deja el campo vacío para conservar la imagen actual.'}
                </span>
                <button
                  className="wardrobe-secondary-button garment-remove-image-button"
                  type="button"
                  aria-pressed={removeImage}
                  onClick={() => setRemoveImage((current) => !current)}
                >
                  {removeImage ? 'Conservar imagen actual' : 'Eliminar imagen actual'}
                </button>
              </>
            )}
          </label>

          {fieldError('user_id') && <p className="garment-field-error garment-field-wide">{fieldError('user_id')}</p>}

          <div className="garment-form-actions garment-field-wide">
            <button className="wardrobe-secondary-button" type="button" onClick={onCancel} disabled={saving}>Cancelar</button>
            <button className="primary-button" type="submit" disabled={saving} aria-busy={saving}>
              {saving && <span className="button-spinner" aria-hidden="true" />}
              {saving ? 'Guardando…' : isEditing ? 'Guardar cambios' : 'Añadir prenda'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
