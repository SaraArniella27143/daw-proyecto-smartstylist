import { useEffect, useRef, useState } from 'react';
import { getApiFieldErrors } from '../../shared/apiError';
import { useToast } from '../../shared/ToastContext';
import CatalogForm from './components/CatalogForm';
import DeleteCatalogItemDialog from './components/DeleteCatalogItemDialog';
import {
  createCatalogItem,
  deleteCatalogItem,
  getCatalogData,
  getCatalogErrorMessage,
  updateCatalogItem,
} from './catalogService';
import './catalog.css';

const catalogTypes = [
  { key: 'categories', label: 'Categorías', singular: 'categoría', icon: '▦' },
  { key: 'colors', label: 'Colores', singular: 'color', icon: '◉' },
  { key: 'styles', label: 'Estilos', singular: 'estilo', icon: '✳' },
];

const outfitGroupLabels = {
  upper_body: 'Parte superior',
  lower_body: 'Parte inferior',
  full_body: 'Prenda completa',
  optional: 'Complemento',
};

function itemDescription(type, item) {
  if (type === 'categories') return outfitGroupLabels[item.outfit_group] || 'Tipo sin especificar';
  if (type === 'colors') return item.hex_code?.toUpperCase() || 'Sin código';
  return item.description || 'Sin descripción';
}

function CatalogCard({ type, item, onEdit, onDelete }) {
  return (
    <article className="catalog-card">
      {type === 'colors' ? (
        <span
          className="catalog-color-swatch"
          style={{ backgroundColor: item.hex_code }}
          role="img"
          aria-label={`Muestra de color ${item.hex_code}`}
        />
      ) : (
        <span className="catalog-card-icon" aria-hidden="true">
          {type === 'categories' ? '▦' : '✳'}
        </span>
      )}
      <div className="catalog-card-details">
        <h3>{item.name}</h3>
        <p>{itemDescription(type, item)}</p>
        {type === 'categories' && item.description && (
          <p className="catalog-card-description">{item.description}</p>
        )}
      </div>
      <div className="catalog-card-actions">
        <button type="button" onClick={() => onEdit(item)} aria-label={`Editar ${item.name}`}>
          Editar
        </button>
        <button
          className="catalog-delete-button"
          type="button"
          onClick={() => onDelete(item)}
          aria-label={`Eliminar ${item.name}`}
        >
          Eliminar
        </button>
      </div>
    </article>
  );
}

export default function CatalogPage() {
  const { notify } = useToast();
  const addButtonRef = useRef(null);
  const saveInFlight = useRef(false);
  const deleteInFlight = useRef(false);
  const [catalog, setCatalog] = useState({ categories: [], colors: [], styles: [] });
  const [activeType, setActiveType] = useState('categories');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [editingItem, setEditingItem] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [formMessage, setFormMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [pendingDeletion, setPendingDeletion] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;

    getCatalogData()
      .then((data) => {
        if (active) setCatalog(data);
      })
      .catch((error) => {
        if (active) setLoadError(getCatalogErrorMessage(error, 'cargar el catálogo'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [retryCount]);

  const activeCatalogType = catalogTypes.find((type) => type.key === activeType);
  const activeItems = catalog[activeType];

  const clearFormFeedback = () => {
    setFormErrors({});
    setFormMessage('');
  };

  const openCreateForm = () => {
    setEditingItem(null);
    clearFormFeedback();
    setFormOpen(true);
  };

  const openEditForm = (item) => {
    setEditingItem(item);
    clearFormFeedback();
    setFormOpen(true);
  };

  const closeForm = () => {
    if (saving) return;
    setFormOpen(false);
    setEditingItem(null);
    clearFormFeedback();
  };

  const retryLoading = () => {
    setLoadError('');
    setLoading(true);
    setRetryCount((count) => count + 1);
  };

  const handleSave = async (attributes) => {
    if (saveInFlight.current) return;
    saveInFlight.current = true;
    setSaving(true);
    clearFormFeedback();

    try {
      const item = editingItem
        ? await updateCatalogItem(activeType, editingItem.id, attributes)
        : await createCatalogItem(activeType, attributes);

      setCatalog((current) => ({
        ...current,
        [activeType]: editingItem
          ? current[activeType].map((currentItem) => (
            currentItem.id === item.id ? item : currentItem
          ))
          : [...current[activeType], item],
      }));
      setFormOpen(false);
      setEditingItem(null);
      notify(
        editingItem ? 'El elemento del catálogo se ha actualizado.' : 'El elemento se ha añadido al catálogo.',
        'success',
      );
    } catch (error) {
      const message = getCatalogErrorMessage(
        error,
        editingItem ? 'actualizar el elemento' : 'añadir el elemento',
      );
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
    setDeleting(true);

    try {
      await deleteCatalogItem(pendingDeletion.type, pendingDeletion.item.id);
      setCatalog((current) => ({
        ...current,
        [pendingDeletion.type]: current[pendingDeletion.type].filter(
          (item) => item.id !== pendingDeletion.item.id,
        ),
      }));
      setPendingDeletion(null);
      notify('El elemento se ha eliminado del catálogo.', 'success');
    } catch (error) {
      const message = getCatalogErrorMessage(error, 'eliminar el elemento');
      if (error.response?.status !== 401) notify(message, 'error');
    } finally {
      deleteInFlight.current = false;
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <section className="dashboard-content catalog-content catalog-loading" aria-busy="true">
        <p className="sr-only" role="status">Cargando el catálogo…</p>
        <header className="catalog-heading" aria-hidden="true">
          <div><span /><span /><span /></div>
          <span />
        </header>
        <div className="catalog-skeleton-tabs" aria-hidden="true"><span /><span /><span /></div>
        <div className="catalog-grid" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => <div className="catalog-skeleton-card" key={index} />)}
        </div>
      </section>
    );
  }

  if (loadError) {
    return (
      <section className="catalog-page-state">
        <span className="eyebrow">ADMINISTRACIÓN</span>
        <h1>No se pudo cargar el catálogo.</h1>
        <p role="alert">{loadError}</p>
        <button className="primary-button" type="button" onClick={retryLoading}>Reintentar</button>
      </section>
    );
  }

  return (
    <section className="dashboard-content catalog-content">
      <header className="catalog-heading">
        <div>
          <span className="eyebrow">ADMINISTRACIÓN</span>
          <h1>Catálogo<span className="welcome-dot">.</span></h1>
          <p>Gestiona las categorías, colores y estilos disponibles en SmartStylist.</p>
        </div>
        <button
          ref={addButtonRef}
          className="primary-button catalog-add-button"
          type="button"
          onClick={openCreateForm}
        >
          <span aria-hidden="true">＋</span>Añadir {activeCatalogType.singular}
        </button>
      </header>

      <div className="catalog-tabs" role="group" aria-label="Tipo de elemento del catálogo">
        {catalogTypes.map((type) => (
          <button
            key={type.key}
            className={`catalog-tab ${type.key === activeType ? 'is-active' : ''}`}
            type="button"
            aria-pressed={type.key === activeType}
            onClick={() => setActiveType(type.key)}
          >
            <span aria-hidden="true">{type.icon}</span>
            {type.label}
            <span className="catalog-tab-count">{catalog[type.key].length}</span>
          </button>
        ))}
      </div>

      <div className="catalog-results-heading">
        <h2>{activeCatalogType.label}</h2>
        <span>{activeItems.length} {activeItems.length === 1 ? activeCatalogType.singular : activeCatalogType.label.toLocaleLowerCase('es')}</span>
      </div>

      {activeItems.length ? (
        <div className="catalog-grid">
          {activeItems.map((item) => (
            <CatalogCard
              key={item.id}
              type={activeType}
              item={item}
              onEdit={openEditForm}
              onDelete={(selectedItem) => setPendingDeletion({ type: activeType, item: selectedItem })}
            />
          ))}
        </div>
      ) : (
        <div className="catalog-empty">
          <span aria-hidden="true">{activeCatalogType.icon}</span>
          <h3>Aún no hay {activeCatalogType.label.toLocaleLowerCase('es')}</h3>
          <p>Añade el primer elemento para que esté disponible en el catálogo.</p>
          <button className="primary-button" type="button" onClick={openCreateForm}>
            Añadir {activeCatalogType.singular}
          </button>
        </div>
      )}

      {formOpen && (
        <CatalogForm
          type={activeType}
          item={editingItem}
          errors={formErrors}
          message={formMessage}
          saving={saving}
          fallbackFocusRef={addButtonRef}
          onSubmit={handleSave}
          onCancel={closeForm}
        />
      )}
      {pendingDeletion && (
        <DeleteCatalogItemDialog
          item={pendingDeletion.item}
          typeLabel={catalogTypes.find((type) => type.key === pendingDeletion.type).singular}
          deleting={deleting}
          fallbackFocusRef={addButtonRef}
          onCancel={() => {
            if (!deleting) setPendingDeletion(null);
          }}
          onConfirm={confirmDelete}
        />
      )}
    </section>
  );
}
