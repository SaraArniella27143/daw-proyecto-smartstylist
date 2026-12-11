import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getApiFieldErrors } from '../../shared/apiError';
import { useToast } from '../../shared/ToastContext';
import DeleteOutfitDialog from './components/DeleteOutfitDialog';
import OutfitCard from './components/OutfitCard';
import OutfitForm from './components/OutfitForm';
import {
  createOutfit,
  deleteOutfit,
  getOutfitsData,
  getOutfitsErrorMessage,
  replaceOutfitGarments,
  updateOutfit,
} from './outfitsService';
import './outfits.css';

export default function OutfitsPage() {
  const { notify } = useToast();
  const navigate = useNavigate();
  const saveInFlight = useRef(false);
  const deleteInFlight = useRef(false);
  const addButtonRef = useRef(null);
  const [outfits, setOutfits] = useState([]);
  const [garments, setGarments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [editingOutfit, setEditingOutfit] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [formMessage, setFormMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [pendingDeletion, setPendingDeletion] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let active = true;

    getOutfitsData()
      .then((data) => {
        if (!active) return;
        setOutfits(data.outfits);
        setGarments(data.garments);
      })
      .catch((error) => {
        if (active) setLoadError(getOutfitsErrorMessage(error, 'cargar tus looks'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [retryCount]);

  const clearFormFeedback = () => {
    setFormErrors({});
    setFormMessage('');
  };

  const openCreateForm = () => {
    setEditingOutfit(null);
    clearFormFeedback();
    setIsFormOpen(true);
  };

  const openEditForm = (outfit) => {
    setEditingOutfit(outfit);
    clearFormFeedback();
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingOutfit(null);
    clearFormFeedback();
  };

  const retryLoading = () => {
    setLoading(true);
    setLoadError('');
    setRetryCount((count) => count + 1);
  };

  const handleSave = async (attributes) => {
    if (saveInFlight.current) return;
    saveInFlight.current = true;
    setSaving(true);
    clearFormFeedback();

    const wasEditing = Boolean(editingOutfit);
    let outfitSaved = false;

    try {
      let outfit;
      if (wasEditing) {
        outfit = await updateOutfit(editingOutfit.id, {
          name: attributes.name,
          description: attributes.description,
        });
        outfitSaved = true;
        setOutfits((current) => current.map((item) => (
          item.id === outfit.id ? outfit : item
        )));
      } else {
        outfit = await createOutfit({
          name: attributes.name,
          description: attributes.description,
        });
        outfitSaved = true;
        setEditingOutfit(outfit);
        setOutfits((current) => [outfit, ...current]);
      }

      const savedOutfit = await replaceOutfitGarments(outfit.id, attributes.garments);
      setOutfits((current) => current.map((item) => (
        item.id === savedOutfit.id ? savedOutfit : item
      )));
      notify(wasEditing ? 'El look se ha actualizado correctamente.' : 'El look se ha creado correctamente.', 'success');
      closeForm();
    } catch (error) {
      const message = outfitSaved
        ? wasEditing
          ? 'Los datos del look se guardaron, pero no se pudo actualizar su composición. Vuelve a intentarlo.'
          : 'El look se creó, pero no se pudo guardar su composición. Vuelve a intentarlo sin crear otro look.'
        : getOutfitsErrorMessage(error, wasEditing ? 'guardar el look' : 'crear el look');
      setFormErrors(getApiFieldErrors(error));
      setFormMessage(message);
      if (error.response?.status !== 422 && error.response?.status !== 401) {
        notify(message, 'error');
      }
    } finally {
      saveInFlight.current = false;
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDeletion || deleteInFlight.current) return;
    deleteInFlight.current = true;
    const outfit = pendingDeletion;
    setDeletingId(outfit.id);

    try {
      await deleteOutfit(outfit.id);
      setOutfits((current) => current.filter((item) => item.id !== outfit.id));
      setPendingDeletion(null);
      notify('El look se ha eliminado correctamente.', 'success');
    } catch (error) {
      if (error.response?.status !== 401) {
        notify(getOutfitsErrorMessage(error, 'eliminar el look'), 'error');
      }
    } finally {
      deleteInFlight.current = false;
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <section className="dashboard-content outfits-content outfits-loading" aria-busy="true">
        <p className="sr-only" role="status">Cargando tus looks…</p>
        <header className="outfits-heading" aria-hidden="true">
          <div><span /><span /><span /></div>
          <span />
        </header>
        <div className="outfit-grid" aria-hidden="true">
          {Array.from({ length: 3 }, (_, index) => <div className="outfit-skeleton" key={index} />)}
        </div>
      </section>
    );
  }

  if (loadError) {
    return (
      <section className="outfit-page-state">
        <span className="eyebrow">TU ESPACIO PERSONAL</span>
        <h1>No se pudieron cargar tus looks.</h1>
        <p role="alert">{loadError}</p>
        <button className="primary-button" type="button" onClick={retryLoading}>Reintentar</button>
      </section>
    );
  }

  return (
    <section className="dashboard-content outfits-content">
      <header className="outfits-heading">
        <div>
          <span className="eyebrow">COMBINA LO QUE YA ES TUYO</span>
          <h1>Mis looks<span className="welcome-dot">.</span></h1>
          <p>Guarda tus combinaciones favoritas usando las prendas de tu armario.</p>
        </div>
        <button
          ref={addButtonRef}
          className="primary-button outfit-add-button"
          type="button"
          onClick={openCreateForm}
        >
          <span aria-hidden="true">＋</span>Crear look
        </button>
      </header>

      <div className="outfits-results-heading">
        <h2>Mis combinaciones</h2>
        <span>{outfits.length} {outfits.length === 1 ? 'look' : 'looks'}</span>
      </div>

      {outfits.length ? (
        <div className="outfit-grid">
          {outfits.map((outfit) => (
            <OutfitCard
              key={outfit.id}
              outfit={outfit}
              onEdit={openEditForm}
              onDelete={setPendingDeletion}
            />
          ))}
        </div>
      ) : (
        <div className="outfit-empty">
          <span aria-hidden="true">✳</span>
          <h2>Aún no has creado ningún look</h2>
          <p>Elige prendas de tu armario y guarda combinaciones para tenerlas a mano.</p>
          <button className="primary-button" type="button" onClick={openCreateForm}>Crear mi primer look</button>
          {!garments.length && (
            <button className="outfit-link-button" type="button" onClick={() => navigate('/mi-armario')}>
              Ir a mi armario
            </button>
          )}
        </div>
      )}

      {isFormOpen && (
        <OutfitForm
          outfit={editingOutfit}
          garments={garments}
          errors={formErrors}
          message={formMessage}
          saving={saving}
          fallbackFocusRef={addButtonRef}
          onSubmit={handleSave}
          onCancel={closeForm}
        />
      )}
      {pendingDeletion && (
        <DeleteOutfitDialog
          outfit={pendingDeletion}
          deleting={deletingId === pendingDeletion.id}
          fallbackFocusRef={addButtonRef}
          onCancel={() => setPendingDeletion(null)}
          onConfirm={confirmDelete}
        />
      )}
    </section>
  );
}
