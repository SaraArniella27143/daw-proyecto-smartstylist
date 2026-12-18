import { useEffect, useRef, useState } from 'react';
import { getApiFieldErrors } from '../../shared/apiError';
import {
  getInspirationErrorMessage,
  getInspirationOptions,
  getOutfitSuggestions,
} from './inspirationService';
import './inspiration.css';

const seasons = [
  { value: 'spring', label: 'Primavera' },
  { value: 'summer', label: 'Verano' },
  { value: 'autumn', label: 'Otoño' },
  { value: 'winter', label: 'Invierno' },
];

function getCurrentSeason() {
  const month = new Date().getMonth();
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  if (month >= 8 && month <= 10) return 'autumn';
  return 'winter';
}

function getSuggestionFilters({ season, colorId, styleId, limit }) {
  return {
    season,
    ...(colorId && { color_id: Number(colorId) }),
    ...(styleId && { style_id: Number(styleId) }),
    limit: Number(limit),
  };
}

function SuggestionCard({ suggestion, index }) {
  return (
    <article className="inspiration-card">
      <header className="inspiration-card-heading">
        <div>
          <span className="inspiration-card-label">LOOK SUGERIDO · {String(index + 1).padStart(2, '0')}</span>
          <h2>{suggestion.name}</h2>
        </div>
        <span className="inspiration-card-mark" aria-hidden="true">✧</span>
      </header>
      <ul className="inspiration-garment-list" aria-label={`Prendas de ${suggestion.name}`}>
        {suggestion.garments.map((garment) => (
          <li key={garment.id}>
            <div>
              <strong>{garment.name}</strong>
              <span>
                {[garment.category?.name, garment.color?.name, garment.style?.name]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
              {garment.note && <p>{garment.note}</p>}
            </div>
            {garment.is_primary && <span className="inspiration-primary-label">Principal</span>}
          </li>
        ))}
      </ul>
    </article>
  );
}

export default function InspirationPage() {
  const initialSeason = getCurrentSeason();
  const [season, setSeason] = useState(initialSeason);
  const [colorId, setColorId] = useState('');
  const [styleId, setStyleId] = useState('');
  const [limit, setLimit] = useState('5');
  const appliedFilters = useRef(getSuggestionFilters({
    season: initialSeason,
    colorId: '',
    styleId: '',
    limit: '5',
  }));
  const [colors, setColors] = useState([]);
  const [styles, setStyles] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    Promise.all([getInspirationOptions(), getOutfitSuggestions(appliedFilters.current)])
      .then(([options, results]) => {
        if (!active) return;
        setColors(options.colors);
        setStyles(options.styles);
        setSuggestions(results);
        setFieldErrors({});
      })
      .catch((error) => {
        if (!active) return;
        setFieldErrors(getApiFieldErrors(error));
        setErrorMessage(getInspirationErrorMessage(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [retryCount]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setErrorMessage('');
    setFieldErrors({});
    appliedFilters.current = getSuggestionFilters({ season, colorId, styleId, limit });

    try {
      const results = await getOutfitSuggestions(appliedFilters.current);
      setSuggestions(results);
    } catch (error) {
      setFieldErrors(getApiFieldErrors(error));
      setErrorMessage(getInspirationErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const retryLoading = () => {
    setErrorMessage('');
    setFieldErrors({});
    setLoading(true);
    setRetryCount((count) => count + 1);
  };

  return (
    <section className="dashboard-content inspiration-content" aria-busy={loading}>
      <header className="inspiration-heading">
        <div>
          <span className="eyebrow">IDEAS PARA VESTIRTE DE TI</span>
          <h1>Inspiración<span className="welcome-dot">.</span></h1>
          <p>Encuentra combinaciones nuevas con las prendas que ya tienes.</p>
        </div>
        <span className="inspiration-heading-mark" aria-hidden="true">✧</span>
      </header>

      <form className="inspiration-filters" onSubmit={handleSubmit} aria-busy={loading}>
        <label className="inspiration-field" htmlFor="inspiration-season">
          Temporada
          <select
            id="inspiration-season"
            value={season}
            onChange={(event) => setSeason(event.target.value)}
            disabled={loading}
            required
            aria-invalid={Boolean(fieldErrors.season)}
            aria-describedby={fieldErrors.season ? 'inspiration-season-error' : undefined}
          >
            {seasons.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
          {fieldErrors.season && (
            <span className="inspiration-field-error" id="inspiration-season-error">
              {fieldErrors.season[0]}
            </span>
          )}
        </label>

        <label className="inspiration-field" htmlFor="inspiration-color">
          <span className="inspiration-field-label">
            Color <span>(opcional)</span>
          </span>
          <select
            id="inspiration-color"
            value={colorId}
            onChange={(event) => setColorId(event.target.value)}
            disabled={loading}
            aria-invalid={Boolean(fieldErrors.color_id)}
            aria-describedby={fieldErrors.color_id ? 'inspiration-color-error' : undefined}
          >
            <option value="">Todos los colores</option>
            {colors.map((color) => <option key={color.id} value={color.id}>{color.name}</option>)}
          </select>
          {fieldErrors.color_id && (
            <span className="inspiration-field-error" id="inspiration-color-error">
              {fieldErrors.color_id[0]}
            </span>
          )}
        </label>

        <label className="inspiration-field" htmlFor="inspiration-style">
          <span className="inspiration-field-label">
            Estilo <span>(opcional)</span>
          </span>
          <select
            id="inspiration-style"
            value={styleId}
            onChange={(event) => setStyleId(event.target.value)}
            disabled={loading}
            aria-invalid={Boolean(fieldErrors.style_id)}
            aria-describedby={fieldErrors.style_id ? 'inspiration-style-error' : undefined}
          >
            <option value="">Todos los estilos</option>
            {styles.map((style) => <option key={style.id} value={style.id}>{style.name}</option>)}
          </select>
          {fieldErrors.style_id && (
            <span className="inspiration-field-error" id="inspiration-style-error">
              {fieldErrors.style_id[0]}
            </span>
          )}
        </label>

        <label className="inspiration-field inspiration-limit-field" htmlFor="inspiration-limit">
          <span className="inspiration-field-label">
            Resultados
            <span className="inspiration-field-hint" id="inspiration-limit-hint">Entre 1 y 10 looks</span>
          </span>
          <input
            id="inspiration-limit"
            type="number"
            min="1"
            max="10"
            step="1"
            value={limit}
            onChange={(event) => setLimit(event.target.value)}
            disabled={loading}
            required
            aria-invalid={Boolean(fieldErrors.limit)}
            aria-describedby={fieldErrors.limit ? 'inspiration-limit-hint inspiration-limit-error' : 'inspiration-limit-hint'}
          />
          {fieldErrors.limit && (
            <span className="inspiration-field-error" id="inspiration-limit-error">
              {fieldErrors.limit[0]}
            </span>
          )}
        </label>

        <div className="inspiration-filter-actions">
          <button className="primary-button" type="submit" disabled={loading}>
            {loading && <span className="button-spinner" aria-hidden="true" />}
            {loading ? 'Buscando…' : 'Buscar inspiración'}
          </button>
        </div>
      </form>

      {errorMessage ? (
        <div className="inspiration-page-state">
          <span className="inspiration-state-mark" aria-hidden="true">!</span>
          <h2>No se pudieron cargar las sugerencias.</h2>
          <p role="alert">{errorMessage}</p>
          <button className="primary-button" type="button" onClick={retryLoading}>
            Reintentar
          </button>
        </div>
      ) : loading ? (
        <div className="inspiration-loading" role="status" aria-live="polite">
          <span className="inspiration-state-mark" aria-hidden="true">✧</span>
          <p>Buscando combinaciones para ti…</p>
        </div>
      ) : suggestions.length ? (
        <>
          <div className="inspiration-results-heading">
            <h2>Tus ideas para esta temporada</h2>
            <span>{suggestions.length} {suggestions.length === 1 ? 'look' : 'looks'}</span>
          </div>
          <div className="inspiration-grid">
            {suggestions.map((suggestion, index) => (
              <SuggestionCard key={`${suggestion.name}-${index}`} suggestion={suggestion} index={index} />
            ))}
          </div>
        </>
      ) : (
        <div className="inspiration-page-state" role="status">
          <span className="inspiration-state-mark" aria-hidden="true">✧</span>
          <h2>Aún no hay combinaciones para estos filtros.</h2>
          <p>Prueba otra temporada, color o estilo para descubrir más posibilidades.</p>
        </div>
      )}
    </section>
  );
}
