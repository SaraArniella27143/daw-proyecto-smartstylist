import { useEffect, useMemo, useState } from 'react';
import GarmentCard from './components/GarmentCard';
import GarmentForm from './components/GarmentForm';
import DeleteGarmentDialog from './components/DeleteGarmentDialog';
import {
  createGarment,
  deleteGarment,
  getWardrobeData,
  getWardrobeErrorMessage,
  updateGarment,
} from './wardrobeService';
import './wardrobe.css';

export default function WardrobePage() {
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
  const [feedback, setFeedback] = useState('');
  const [actionError, setActionError] = useState('');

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
    setActionError('');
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
    setActionError('');
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingGarment(null);
    setFormErrors({});
    setFormMessage('');
  };

  const handleSave = async (attributes) => {
    setSaving(true);
    setFormErrors({});
    setFormMessage('');
    setFeedback('');
    setActionError('');

    try {
      if (editingGarment) {
        const updatedGarment = await updateGarment(editingGarment.id, attributes);
        setGarments((current) => current.map((item) => (
          item.id === updatedGarment.id ? updatedGarment : item
        )));
        setFeedback('La prenda se ha actualizado correctamente.');
      } else {
        const newGarment = await createGarment(attributes);
        setGarments((current) => [newGarment, ...current]);
        setFeedback('La prenda se ha añadido a tu armario.');
      }

      closeForm();
    } catch (error) {
      setFormErrors(error.response?.data?.errors || {});
      setFormMessage(getWardrobeErrorMessage(error, 'guardar la prenda'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (garment) => {
    setPendingDeletion(garment);
    setFeedback('');
    setActionError('');
  };

  const confirmDelete = async () => {
    if (!pendingDeletion) return;
    const garment = pendingDeletion;
    setDeletingId(garment.id);

    try {
      await deleteGarment(garment.id);
      setGarments((current) => current.filter((item) => item.id !== garment.id));
      setFeedback('La prenda se ha eliminado de tu armario.');
      setPendingDeletion(null);
    } catch (error) {
      setActionError(getWardrobeErrorMessage(error, 'eliminar la prenda'));
      setPendingDeletion(null);
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <section className="wardrobe-state" role="status">
        <span className="wardrobe-spinner" />
        <p>Estamos preparando tu armario…</p>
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
        <button className="primary-button wardrobe-add-button" type="button" onClick={openCreateForm}>
          <span aria-hidden="true">＋</span>Añadir prenda
        </button>
      </header>

      {feedback && <p className="wardrobe-feedback" role="status">{feedback}</p>}
      {actionError && <p className="wardrobe-action-error" role="alert">{actionError}</p>}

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
          onSubmit={handleSave}
          onCancel={closeForm}
        />
      )}
      {pendingDeletion && (
        <DeleteGarmentDialog
          garment={pendingDeletion}
          deleting={deletingId === pendingDeletion.id}
          onCancel={() => setPendingDeletion(null)}
          onConfirm={confirmDelete}
        />
      )}
    </section>
  );
}
