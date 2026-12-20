import { useEffect, useMemo, useRef, useState } from 'react';
import GarmentCard from './components/GarmentCard';
import GarmentForm from './components/GarmentForm';
import DeleteGarmentDialog from './components/DeleteGarmentDialog';
import GarmentImageDialog from './components/GarmentImageDialog';
import {
  createGarment,
  deleteGarment,
  getWardrobeData,
  getWardrobeErrorMessage,
  updateGarment,
} from './wardrobeService';
import { getApiFieldErrors } from '../../shared/apiError';
import { useToast } from '../../shared/ToastContext';
import './wardrobe.css';

export default function WardrobePage() {
  const { notify } = useToast();
  const saveInFlight = useRef(false);
  const deleteInFlight = useRef(false);
  const addButtonRef = useRef(null);
  const [garments, setGarments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [colors, setColors] = useState([]);
  const [styles, setStyles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [editingGarment, setEditingGarment] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [formMessage, setFormMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [pendingDeletion, setPendingDeletion] = useState(null);
  const [previewGarment, setPreviewGarment] = useState(null);

  useEffect(() => {
    let active = true;

    getWardrobeData()
      .then((data) => {
        if (!active) return;
        setGarments(data.garments);
        setCategories(data.categories);
        setColors(data.colors);
        setStyles(data.styles);
      })
      .catch((error) => {
        if (active) {
          setLoadError(getWardrobeErrorMessage(error, 'cargar tu armario'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [retryCount]);

  const visibleGarments = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase('es');

    return garments.filter((garment) => {
      const matchesCategory = !categoryFilter || String(garment.category_id) === categoryFilter;
      const searchableText = [
        garment.name,
        garment.category?.name,
        garment.color?.name,
        garment.style?.name,
      ].filter(Boolean).join(' ').toLocaleLowerCase('es');

      return matchesCategory && (!normalizedSearch || searchableText.includes(normalizedSearch));
    });
  }, [garments, search, categoryFilter]);

  const openCreateForm = () => {
    setEditingGarment(null);
    setFormErrors({});
    setFormMessage('');
    setIsFormOpen(true);
  };

  const retryLoading = () => {
    setLoadError('');
    setLoading(true);
    setRetryCount((count) => count + 1);
  };

  const openEditForm = (garment) => {
    setEditingGarment(garment);
    setFormErrors({});
    setFormMessage('');
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingGarment(null);
    setFormErrors({});
    setFormMessage('');
  };

  const openImagePreview = (garment, imageUrl) => {
    setPreviewGarment({ garment, imageUrl });
  };

  const handleSave = async (attributes) => {
    if (saveInFlight.current) return;
    saveInFlight.current = true;
    setSaving(true);
    setFormErrors({});
    setFormMessage('');

    try {
      if (editingGarment) {
        const updatedGarment = await updateGarment(editingGarment.id, attributes);
        setGarments((current) => current.map((item) => (
          item.id === updatedGarment.id ? updatedGarment : item
        )));
        notify('La prenda se ha actualizado correctamente.', 'success');
      } else {
        const newGarment = await createGarment(attributes);
        setGarments((current) => [newGarment, ...current]);
        notify('La prenda se ha añadido a tu armario.', 'success');
      }

      closeForm();
    } catch (error) {
      const errorMessage = getWardrobeErrorMessage(error, 'guardar la prenda');
      setFormErrors(getApiFieldErrors(error));
      setFormMessage(errorMessage);
      if (error.response?.status !== 422 && error.response?.status !== 401) {
        notify(errorMessage, 'error');
      }
    } finally {
      saveInFlight.current = false;
      setSaving(false);
    }
  };

  const handleDelete = (garment) => {
    setPendingDeletion(garment);
  };

  const confirmDelete = async () => {
    if (!pendingDeletion || deleteInFlight.current) return;
    deleteInFlight.current = true;
    const garment = pendingDeletion;
    setDeletingId(garment.id);

    try {
      await deleteGarment(garment.id);
      setGarments((current) => current.filter((item) => item.id !== garment.id));
      notify('La prenda se ha eliminado de tu armario.', 'success');
      setPendingDeletion(null);
    } catch (error) {
      if (error.response?.status !== 401) {
        notify(getWardrobeErrorMessage(error, 'eliminar la prenda'), 'error');
      }
    } finally {
      deleteInFlight.current = false;
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <section className="dashboard-content wardrobe-content wardrobe-loading" aria-busy="true">
        <p className="sr-only" role="status">Cargando tu armario…</p>
        <header className="wardrobe-heading" aria-hidden="true">
          <div className="wardrobe-skeleton-heading">
            <span className="wardrobe-skeleton-block wardrobe-skeleton-eyebrow" />
            <span className="wardrobe-skeleton-block wardrobe-skeleton-title" />
            <span className="wardrobe-skeleton-block wardrobe-skeleton-description" />
          </div>
          <span className="wardrobe-skeleton-block wardrobe-skeleton-button" />
        </header>
        <div className="wardrobe-skeleton-toolbar" aria-hidden="true">
          <span className="wardrobe-skeleton-block" />
          <span className="wardrobe-skeleton-block" />
        </div>
        <div className="wardrobe-results-heading">
          <h2>Cargando tus prendas…</h2>
        </div>
        <div className="garment-grid wardrobe-skeleton-grid" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => (
            <div className="wardrobe-skeleton-card" key={index}>
              <span className="wardrobe-skeleton-block wardrobe-skeleton-image" />
              <div>
                <span className="wardrobe-skeleton-block wardrobe-skeleton-name" />
                <span className="wardrobe-skeleton-block wardrobe-skeleton-detail" />
                <span className="wardrobe-skeleton-block wardrobe-skeleton-actions" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (loadError) {
    return (
      <section className="wardrobe-state">
        <span className="eyebrow">TU ESPACIO PERSONAL</span>
        <h1>No se pudo cargar el armario.</h1>
        <p role="alert">{loadError}</p>
        <button className="primary-button" type="button" onClick={retryLoading}>
          Reintentar
        </button>
      </section>
    );
  }

  return (
    <section className="dashboard-content wardrobe-content">
      <header className="wardrobe-heading">
        <div>
          <span className="eyebrow">TU ESTILO, A TU MANERA</span>
          <h1>Mi armario<span className="welcome-dot">.</span></h1>
          <p>Organiza tus prendas y ten siempre a mano lo que te hace sentir tú.</p>
        </div>
        <button ref={addButtonRef} className="primary-button wardrobe-add-button" type="button" onClick={openCreateForm}>
          <span aria-hidden="true">＋</span>Añadir prenda
        </button>
      </header>

      <div className="wardrobe-toolbar">
        <label className="wardrobe-search">
          <span className="sr-only">Buscar prendas</span>
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por nombre, color o estilo"
          />
        </label>
        <label className="wardrobe-category-filter">
          <span className="sr-only">Filtrar por categoría</span>
          <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
            <option value="">Todas las categorías</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
      </div>

      <div className="wardrobe-results-heading">
        <h2>Mis prendas</h2>
        <span>{visibleGarments.length} {visibleGarments.length === 1 ? 'prenda' : 'prendas'}</span>
      </div>

      {visibleGarments.length > 0 ? (
        <div className="garment-grid">
          {visibleGarments.map((garment) => (
            <GarmentCard
              key={garment.id}
              garment={garment}
              onEdit={openEditForm}
              onDelete={handleDelete}
              onImageClick={openImagePreview}
              deleting={deletingId === garment.id}
            />
          ))}
        </div>
      ) : (
        <div className="wardrobe-empty">
          <span aria-hidden="true">◇</span>
          <h3>{garments.length ? 'No encontramos prendas' : 'Tu armario está esperando'}</h3>
          <p>
            {garments.length
              ? 'Prueba con otra búsqueda o cambia la categoría seleccionada.'
              : 'Añade tu primera prenda para empezar a organizar tus looks.'}
          </p>
          {!garments.length && (
            <button className="primary-button" type="button" onClick={openCreateForm}>Añadir primera prenda</button>
          )}
        </div>
      )}

      {isFormOpen && (
        <GarmentForm
          garment={editingGarment}
          categories={categories}
          colors={colors}
          styles={styles}
          errors={formErrors}
          message={formMessage}
          saving={saving}
          fallbackFocusRef={addButtonRef}
          onSubmit={handleSave}
          onCancel={closeForm}
        />
      )}
      {pendingDeletion && (
        <DeleteGarmentDialog
          garment={pendingDeletion}
          deleting={deletingId === pendingDeletion.id}
          fallbackFocusRef={addButtonRef}
          onCancel={() => setPendingDeletion(null)}
          onConfirm={confirmDelete}
        />
      )}
      {previewGarment && (
        <GarmentImageDialog
          garment={previewGarment.garment}
          imageUrl={previewGarment.imageUrl}
          onClose={() => setPreviewGarment(null)}
        />
      )}
    </section>
  );
}
