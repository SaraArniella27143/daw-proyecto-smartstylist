import { useRef, useState } from 'react';
import useDialogFocus from '../../../shared/hooks/useDialogFocus';

function initialGarments(outfit) {
  return (outfit?.garments || []).map((garment) => ({
    garment_id: garment.id,
    is_primary: Boolean(garment.is_primary),
    note: garment.note || '',
  }));
}

function garmentErrorMessage(errors) {
  return errors.garments?.[0] || '';
}

export default function OutfitForm({
  outfit,
  garments,
  errors,
  message,
  saving,
  fallbackFocusRef,
  onSubmit,
  onCancel,
}) {
  const dialogRef = useRef(null);
  const [name, setName] = useState(outfit?.name || '');
  const [description, setDescription] = useState(outfit?.description || '');
  const [selectedGarments, setSelectedGarments] = useState(() => initialGarments(outfit));
  const isEditing = Boolean(outfit);
  const garmentError = garmentErrorMessage(errors);

  useDialogFocus(dialogRef, onCancel, saving, fallbackFocusRef);

  const toggleGarment = (garmentId) => {
    setSelectedGarments((current) => {
      const selected = current.find((item) => item.garment_id === garmentId);

      if (selected) {
        const remaining = current.filter((item) => item.garment_id !== garmentId);
        if (selected.is_primary && remaining.length) {
          remaining[0] = { ...remaining[0], is_primary: true };
        }
        return remaining;
      }

      return [
        ...current,
        { garment_id: garmentId, is_primary: current.length === 0, note: '' },
      ];
    });
  };

  const setPrimaryGarment = (garmentId) => {
    setSelectedGarments((current) => current.map((item) => ({
      ...item,
      is_primary: item.garment_id === garmentId,
    })));
  };

  const setGarmentNote = (garmentId, note) => {
    setSelectedGarments((current) => current.map((item) => (
      item.garment_id === garmentId ? { ...item, note } : item
    )));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({
      name: name.trim(),
      description: description.trim() || null,
      garments: selectedGarments.map((item) => ({
        ...item,
        note: item.note.trim() || null,
      })),
    });
  };

  return (
    <div className="outfit-modal-backdrop">
      <section
        ref={dialogRef}
        className="outfit-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="outfit-form-title"
        tabIndex="-1"
      >
        <div className="outfit-modal-heading">
          <div>
            <span className="eyebrow">{isEditing ? 'AJUSTA TU COMBINACIÓN' : 'CREA UNA COMBINACIÓN'}</span>
            <h2 id="outfit-form-title">{isEditing ? 'Editar look' : 'Nuevo look'}</h2>
          </div>
          <button
            className="outfit-close-button"
            type="button"
            onClick={onCancel}
            disabled={saving}
            aria-label="Cerrar formulario"
          >
            ×
          </button>
        </div>

        {message && <p className="outfit-form-message" role="alert">{message}</p>}

        <form className="outfit-form" onSubmit={handleSubmit} noValidate aria-busy={saving}>
          <label className="outfit-field" htmlFor="outfit-name">
            Nombre del look
            <input
              id="outfit-name"
              data-dialog-autofocus
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={120}
              required
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'outfit-name-error' : undefined}
            />
            {errors.name && <span className="outfit-field-error" id="outfit-name-error">{errors.name[0]}</span>}
          </label>

          <label className="outfit-field" htmlFor="outfit-description">
            Descripción <span className="outfit-field-optional">(opcional)</span>
            <textarea
              id="outfit-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={255}
              rows={3}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? 'outfit-description-error' : undefined}
            />
            {errors.description && (
              <span className="outfit-field-error" id="outfit-description-error">
                {errors.description[0]}
              </span>
            )}
          </label>

          <fieldset className="outfit-garment-fieldset">
            <legend>Prendas del look <span className="outfit-field-optional">(opcional)</span></legend>
            {garments.length ? (
              <div className="outfit-selectable-garments">
                {garments.map((garment) => {
                  const selected = selectedGarments.find((item) => item.garment_id === garment.id);
                  const selectedIndex = selected
                    ? selectedGarments.findIndex((item) => item.garment_id === garment.id)
                    : -1;
                  const garmentIdError = errors[`garments.${selectedIndex}.garment_id`]?.[0];
                  const primaryError = errors[`garments.${selectedIndex}.is_primary`]?.[0];
                  const noteError = errors[`garments.${selectedIndex}.note`]?.[0];
                  const details = [garment.category?.name, garment.color?.name]
                    .filter(Boolean)
                    .join(' · ');

                  return (
                    <div className="outfit-selectable-garment" key={garment.id}>
                      <label className="outfit-garment-checkbox" htmlFor={`outfit-garment-${garment.id}`}>
                        <input
                          id={`outfit-garment-${garment.id}`}
                          type="checkbox"
                          checked={Boolean(selected)}
                          onChange={() => toggleGarment(garment.id)}
                          aria-invalid={Boolean(garmentIdError)}
                          aria-describedby={garmentIdError ? `outfit-garment-${garment.id}-error` : undefined}
                        />
                        <span>
                          <strong>{garment.name}</strong>
                          {details && <small>{details}</small>}
                          {garmentIdError && (
                            <span className="outfit-field-error" id={`outfit-garment-${garment.id}-error`}>
                              {garmentIdError}
                            </span>
                          )}
                        </span>
                      </label>
                      {selected && (
                        <div className="outfit-garment-settings">
                          <label className="outfit-primary-choice">
                            <input
                              type="radio"
                              name="outfit-primary-garment"
                              checked={selected.is_primary}
                              onChange={() => setPrimaryGarment(garment.id)}
                              aria-label={`Prenda principal: ${garment.name}`}
                              aria-invalid={Boolean(primaryError)}
                              aria-describedby={primaryError ? `outfit-primary-${garment.id}-error` : undefined}
                            />
                            <span>
                              Principal
                              {primaryError && (
                                <span className="outfit-field-error" id={`outfit-primary-${garment.id}-error`}>
                                  {primaryError}
                                </span>
                              )}
                            </span>
                          </label>
                          <label className="outfit-note-field">
                            Nota
                            <input
                              value={selected.note}
                              onChange={(event) => setGarmentNote(garment.id, event.target.value)}
                              maxLength={255}
                              aria-label={`Nota para ${garment.name}`}
                              aria-invalid={Boolean(noteError)}
                              aria-describedby={noteError ? `outfit-note-${garment.id}-error` : undefined}
                            />
                            {noteError && (
                              <span className="outfit-field-error" id={`outfit-note-${garment.id}-error`}>
                                {noteError}
                              </span>
                            )}
                          </label>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="outfit-no-garments">Aún no tienes prendas en tu armario. Puedes guardar el look y añadirlas más tarde.</p>
            )}
            {garmentError && <span className="outfit-field-error" role="alert">{garmentError}</span>}
          </fieldset>

          <div className="outfit-form-actions">
            <button className="wardrobe-secondary-button" type="button" onClick={onCancel} disabled={saving}>
              Cancelar
            </button>
            <button className="primary-button" type="submit" disabled={saving} aria-busy={saving}>
              {saving && <span className="button-spinner" aria-hidden="true" />}
              {saving ? 'Guardando…' : isEditing ? 'Guardar cambios' : 'Crear look'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
