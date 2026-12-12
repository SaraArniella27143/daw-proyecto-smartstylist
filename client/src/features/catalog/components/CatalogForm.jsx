import { useRef, useState } from 'react';
import useDialogFocus from '../../../shared/hooks/useDialogFocus';

const outfitGroups = [
  { value: 'upper_body', label: 'Parte superior' },
  { value: 'lower_body', label: 'Parte inferior' },
  { value: 'full_body', label: 'Prenda completa' },
  { value: 'optional', label: 'Complemento' },
];

function createInitialValues(type, item) {
  return {
    name: item?.name || '',
    description: item?.description || '',
    outfit_group: item?.outfit_group || 'optional',
    hex_code: item?.hex_code || '#806779',
  };
}

function fieldError(errors, field) {
  return errors[field]?.[0] || '';
}

export default function CatalogForm({
  type,
  item,
  errors,
  message,
  saving,
  fallbackFocusRef,
  onSubmit,
  onCancel,
}) {
  const dialogRef = useRef(null);
  const [values, setValues] = useState(() => createInitialValues(type, item));
  const isEditing = Boolean(item);

  useDialogFocus(dialogRef, onCancel, saving, fallbackFocusRef);

  const updateValue = (event) => {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const attributes = { name: values.name.trim() };

    if (type === 'categories') {
      attributes.description = values.description.trim() || null;
      attributes.outfit_group = values.outfit_group;
    } else if (type === 'colors') {
      attributes.hex_code = values.hex_code.toUpperCase();
    } else {
      attributes.description = values.description.trim() || null;
    }

    onSubmit(attributes);
  };

  const nameError = fieldError(errors, 'name');
  const descriptionError = fieldError(errors, 'description');
  const outfitGroupError = fieldError(errors, 'outfit_group');
  const hexCodeError = fieldError(errors, 'hex_code');
  const title = type === 'categories' ? 'categoría' : type === 'colors' ? 'color' : 'estilo';

  return (
    <div
      className="catalog-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onCancel();
      }}
    >
      <section
        ref={dialogRef}
        className="catalog-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="catalog-form-title"
        tabIndex="-1"
      >
        <div className="catalog-modal-heading">
          <div>
            <span className="eyebrow">{isEditing ? 'ACTUALIZA EL CATÁLOGO' : 'AMPLÍA EL CATÁLOGO'}</span>
            <h2 id="catalog-form-title">{isEditing ? 'Editar' : 'Añadir'} {title}</h2>
          </div>
          <button
            className="wardrobe-close-button"
            type="button"
            onClick={onCancel}
            disabled={saving}
            aria-label="Cerrar formulario"
          >
            ×
          </button>
        </div>

        {message && <p className="catalog-form-message" role="alert">{message}</p>}

        <form className="catalog-form" onSubmit={handleSubmit} noValidate aria-busy={saving}>
          <label className="catalog-field" htmlFor="catalog-name">
            Nombre
            <input
              id="catalog-name"
              name="name"
              data-dialog-autofocus
              value={values.name}
              onChange={updateValue}
              maxLength={80}
              required
              aria-invalid={Boolean(nameError)}
              aria-describedby={nameError ? 'catalog-name-error' : undefined}
            />
            {nameError && <span className="catalog-field-error" id="catalog-name-error">{nameError}</span>}
          </label>

          {type === 'categories' && (
            <label className="catalog-field" htmlFor="catalog-outfit-group">
              Tipo de prenda
              <select
                id="catalog-outfit-group"
                name="outfit_group"
                value={values.outfit_group}
                onChange={updateValue}
                required
                aria-invalid={Boolean(outfitGroupError)}
                aria-describedby={outfitGroupError ? 'catalog-outfit-group-error' : undefined}
              >
                {outfitGroups.map((group) => (
                  <option key={group.value} value={group.value}>{group.label}</option>
                ))}
              </select>
              {outfitGroupError && (
                <span className="catalog-field-error" id="catalog-outfit-group-error">{outfitGroupError}</span>
              )}
            </label>
          )}

          {type === 'colors' && (
            <label className="catalog-field" htmlFor="catalog-hex-code">
              Color
              <span className="catalog-color-input-row">
                <input
                  id="catalog-hex-code"
                  name="hex_code"
                  type="color"
                  value={values.hex_code}
                  onChange={updateValue}
                  aria-label="Seleccionar color"
                  aria-invalid={Boolean(hexCodeError)}
                  aria-describedby={hexCodeError ? 'catalog-hex-code-error' : 'catalog-hex-code-value'}
                />
                <span id="catalog-hex-code-value">{values.hex_code.toUpperCase()}</span>
              </span>
              {hexCodeError && <span className="catalog-field-error" id="catalog-hex-code-error">{hexCodeError}</span>}
            </label>
          )}

          {(type === 'categories' || type === 'styles') && (
            <label className="catalog-field" htmlFor="catalog-description">
              Descripción <span className="catalog-optional">(opcional)</span>
              <textarea
                id="catalog-description"
                name="description"
                value={values.description}
                onChange={updateValue}
                maxLength={255}
                rows={3}
                aria-invalid={Boolean(descriptionError)}
                aria-describedby={descriptionError ? 'catalog-description-error' : undefined}
              />
              {descriptionError && (
                <span className="catalog-field-error" id="catalog-description-error">{descriptionError}</span>
              )}
            </label>
          )}

          <div className="catalog-form-actions">
            <button className="wardrobe-secondary-button" type="button" onClick={onCancel} disabled={saving}>
              Cancelar
            </button>
            <button className="primary-button" type="submit" disabled={saving} aria-busy={saving}>
              {saving && <span className="button-spinner" aria-hidden="true" />}
              {saving ? 'Guardando…' : isEditing ? 'Guardar cambios' : 'Añadir'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
