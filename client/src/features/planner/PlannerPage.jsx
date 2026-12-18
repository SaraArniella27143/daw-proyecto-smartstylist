import { useEffect, useRef, useState } from 'react';
import { getApiFieldErrors } from '../../shared/apiError';
import { useToast } from '../../shared/ToastContext';
import DeleteScheduleDialog from './components/DeleteScheduleDialog';
import ScheduleDetailsDialog from './components/ScheduleDetailsDialog';
import ScheduleForm from './components/ScheduleForm';
import {
  createSchedule,
  deleteSchedule,
  getPlannerData,
  getPlannerErrorMessage,
  updateSchedule,
} from './plannerService';
import './planner.css';

function formatScheduledDate(date) {
  return new Intl.DateTimeFormat('es-ES', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
}

function isWithinFilters(schedule, filters) {
  return (!filters.from || schedule.scheduled_date >= filters.from)
    && (!filters.to || schedule.scheduled_date <= filters.to);
}

function orderSchedules(schedules) {
  return [...schedules].sort((first, second) => (
    first.scheduled_date.localeCompare(second.scheduled_date) || first.id - second.id
  ));
}

export default function PlannerPage() {
  const { notify } = useToast();
  const saveInFlight = useRef(false);
  const deleteInFlight = useRef(false);
  const addButtonRef = useRef(null);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [schedules, setSchedules] = useState([]);
  const [outfits, setOutfits] = useState([]);
  const [filterValues, setFilterValues] = useState({ from: '', to: '' });
  const [appliedFilters, setAppliedFilters] = useState({});
  const [filterErrors, setFilterErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [formMessage, setFormMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [pendingDeletion, setPendingDeletion] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [viewingSchedule, setViewingSchedule] = useState(null);

  useEffect(() => {
    let active = true;
    getPlannerData(appliedFilters)
      .then((data) => {
        if (!active) return;
        setSchedules(data.schedules);
        setOutfits(data.outfits);
        setHasLoaded(true);
      })
      .catch((error) => {
        if (active) {
          setLoadError(getPlannerErrorMessage(error, 'cargar tus planificaciones'));
          if (error.response?.status === 422) setFilterErrors(getApiFieldErrors(error));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
          setRefreshing(false);
        }
      });

    return () => {
      active = false;
    };
  }, [appliedFilters, retryCount]);

  const clearFormFeedback = () => {
    setFormErrors({});
    setFormMessage('');
  };

  const openCreateForm = () => {
    setEditingSchedule(null);
    clearFormFeedback();
    setIsFormOpen(true);
  };

  const openEditForm = (schedule) => {
    setEditingSchedule(schedule);
    clearFormFeedback();
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingSchedule(null);
    clearFormFeedback();
  };

  const retryLoading = () => {
    setLoadError('');
    setLoading(!hasLoaded);
    setRefreshing(hasLoaded);
    setRetryCount((count) => count + 1);
  };

  const handleFilterSubmit = (event) => {
    event.preventDefault();
    const errors = {};

    if (filterValues.from && filterValues.to && filterValues.from > filterValues.to) {
      errors.to = ['La fecha final debe ser igual o posterior a la fecha inicial.'];
    }

    setFilterErrors(errors);
    if (Object.keys(errors).length) return;

    setLoadError('');
    setRefreshing(true);
    setAppliedFilters({
      ...(filterValues.from && { from: filterValues.from }),
      ...(filterValues.to && { to: filterValues.to }),
    });
  };

  const clearFilters = () => {
    setLoadError('');
    setRefreshing(true);
    setFilterValues({ from: '', to: '' });
    setFilterErrors({});
    setAppliedFilters({});
  };

  const handleSave = async (attributes) => {
    if (saveInFlight.current) return;
    saveInFlight.current = true;
    setSaving(true);
    clearFormFeedback();
    const wasEditing = Boolean(editingSchedule);

    try {
      const savedSchedule = wasEditing
        ? await updateSchedule(editingSchedule.id, attributes)
        : await createSchedule(attributes);

      setSchedules((current) => {
        const remaining = current.filter((item) => item.id !== savedSchedule.id);
        return isWithinFilters(savedSchedule, appliedFilters)
          ? orderSchedules([...remaining, savedSchedule])
          : remaining;
      });
      notify(
        wasEditing ? 'La planificación se ha actualizado correctamente.' : 'El look se ha planificado correctamente.',
        'success',
      );
      closeForm();
    } catch (error) {
      const errors = getApiFieldErrors(error);
      const message = error.response?.status === 409
        ? 'Ya existe una planificación para esa fecha. Elige otra fecha para continuar.'
        : getPlannerErrorMessage(error, wasEditing ? 'guardar la planificación' : 'crear la planificación');
      if (error.response?.status === 409 && !errors.scheduled_date) {
        errors.scheduled_date = ['Ya hay otra planificación para esta fecha.'];
      }
      setFormErrors(errors);
      setFormMessage(message);
    } finally {
      saveInFlight.current = false;
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDeletion || deleteInFlight.current) return;
    deleteInFlight.current = true;
    setDeleting(true);
    setDeleteError('');

    try {
      await deleteSchedule(pendingDeletion.id);
      setSchedules((current) => current.filter((item) => item.id !== pendingDeletion.id));
      setPendingDeletion(null);
      notify('La planificación se ha eliminado correctamente.', 'success');
    } catch (error) {
      setDeleteError(getPlannerErrorMessage(error, 'eliminar la planificación'));
    } finally {
      deleteInFlight.current = false;
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <section className="dashboard-content planner-content planner-loading" aria-busy="true">
        <p className="sr-only" role="status">Cargando tus planificaciones…</p>
        <header className="planner-heading" aria-hidden="true">
          <div><span /><span /><span /></div>
          <span />
        </header>
        <div className="planner-skeleton" aria-hidden="true" />
      </section>
    );
  }

  if (loadError && !hasLoaded) {
    return (
      <section className="planner-page-state">
        <span className="eyebrow">TU ESPACIO PERSONAL</span>
        <h1>No se pudo cargar el planificador.</h1>
        <p role="alert">{loadError}</p>
        <button className="primary-button" type="button" onClick={retryLoading}>Reintentar</button>
      </section>
    );
  }

  return (
    <section className="dashboard-content planner-content" aria-busy={refreshing}>
      <header className="planner-heading">
        <div>
          <span className="eyebrow">CADA DÍA, UN LOOK A TU MANERA</span>
          <h1>Planificador<span className="welcome-dot">.</span></h1>
          <p>Organiza tus looks y ten siempre a mano lo que quieres vestir.</p>
        </div>
        <button
          ref={addButtonRef}
          className="primary-button planner-add-button"
          type="button"
          onClick={openCreateForm}
          disabled={!outfits.length}
          title={!outfits.length ? 'Crea primero un look completo para planificarlo.' : undefined}
        >
          <span aria-hidden="true">＋</span>Nueva planificación
        </button>
      </header>

      <form className="planner-filters" onSubmit={handleFilterSubmit}>
        <label className="planner-filter-field" htmlFor="planner-from">
          Desde
          <input
            id="planner-from"
            type="date"
            value={filterValues.from}
            onChange={(event) => setFilterValues((current) => ({ ...current, from: event.target.value }))}
            aria-invalid={Boolean(filterErrors.from)}
            aria-describedby={filterErrors.from ? 'planner-from-error' : undefined}
          />
          {filterErrors.from && <span className="planner-field-error" id="planner-from-error">{filterErrors.from[0]}</span>}
        </label>
        <label className="planner-filter-field" htmlFor="planner-to">
          Hasta
          <input
            id="planner-to"
            type="date"
            value={filterValues.to}
            onChange={(event) => setFilterValues((current) => ({ ...current, to: event.target.value }))}
            aria-invalid={Boolean(filterErrors.to)}
            aria-describedby={filterErrors.to ? 'planner-to-error' : undefined}
          />
          {filterErrors.to && <span className="planner-field-error" id="planner-to-error">{filterErrors.to[0]}</span>}
        </label>
        <div className="planner-filter-actions">
          <button className="primary-button" type="submit" disabled={refreshing}>
            {refreshing && <span className="button-spinner" aria-hidden="true" />}
            {refreshing ? 'Filtrando…' : 'Filtrar'}
          </button>
          <button
            className="planner-link-button"
            type="button"
            onClick={clearFilters}
            disabled={refreshing || (!appliedFilters.from && !appliedFilters.to && !filterValues.from && !filterValues.to)}
          >
            Limpiar
          </button>
        </div>
      </form>

      {loadError && (
        <div className="planner-inline-error">
          <p role="alert">{loadError}</p>
          <button className="planner-link-button" type="button" onClick={retryLoading}>Reintentar</button>
        </div>
      )}

      <div className="planner-results-heading">
        <h2>Tu agenda</h2>
        <span>{schedules.length} {schedules.length === 1 ? 'planificación' : 'planificaciones'}</span>
      </div>

      {schedules.length ? (
        <div className="planner-list">
          {schedules.map((schedule) => (
            <article className="planner-card" key={schedule.id}>
              <div className="planner-card-date">
                <span aria-hidden="true">◷</span>
                <time dateTime={schedule.scheduled_date}>{formatScheduledDate(schedule.scheduled_date)}</time>
              </div>
              <div className="planner-card-look">
                <span className="planner-card-label">LOOK PLANIFICADO</span>
                <h3>{schedule.outfit.name}</h3>
                {schedule.outfit.description && <p>{schedule.outfit.description}</p>}
              </div>
              <div className="planner-card-actions" aria-label={`Acciones para ${schedule.outfit.name}`}>
                <button type="button" onClick={() => setViewingSchedule(schedule)}>Consultar</button>
                <button type="button" onClick={() => openEditForm(schedule)}>Editar</button>
                <button
                  className="planner-delete-button"
                  type="button"
                  onClick={() => {
                    setDeleteError('');
                    setPendingDeletion(schedule);
                  }}
                >
                  Eliminar
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="planner-empty">
          <span aria-hidden="true">▦</span>
          <h2>{appliedFilters.from || appliedFilters.to ? 'No hay looks en estas fechas' : 'Tu agenda está vacía'}</h2>
          <p>
            {appliedFilters.from || appliedFilters.to
              ? 'Prueba con otro intervalo o elimina los filtros para ver todas tus planificaciones.'
              : 'Planifica uno de tus looks completos y empieza a organizar tus días.'}
          </p>
          {outfits.length > 0 && (
            <button className="primary-button" type="button" onClick={openCreateForm}>
              Planificar mi primer look
            </button>
          )}
        </div>
      )}

      {isFormOpen && (
        <ScheduleForm
          schedule={editingSchedule}
          outfits={outfits}
          errors={formErrors}
          message={formMessage}
          saving={saving}
          fallbackFocusRef={addButtonRef}
          onSubmit={handleSave}
          onCancel={closeForm}
        />
      )}
      {pendingDeletion && (
        <DeleteScheduleDialog
          schedule={pendingDeletion}
          deleting={deleting}
          errorMessage={deleteError}
          fallbackFocusRef={addButtonRef}
          onCancel={() => setPendingDeletion(null)}
          onConfirm={confirmDelete}
        />
      )}
      {viewingSchedule && (
        <ScheduleDetailsDialog
          key={viewingSchedule.id}
          schedule={viewingSchedule}
          fallbackFocusRef={addButtonRef}
          onClose={() => setViewingSchedule(null)}
        />
      )}
    </section>
  );
}
