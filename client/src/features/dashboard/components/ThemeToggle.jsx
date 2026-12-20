export default function ThemeToggle({ theme, onToggle, className = '' }) {
  const isDark = theme === 'dark';

  return (
    <div className={`theme-toggle ${className}`.trim()}>
      <span className="theme-toggle-icon" aria-hidden="true">{isDark ? '☾' : '☼'}</span>
      <button
        className="theme-toggle-control"
        type="button"
        role="switch"
        aria-checked={isDark}
        aria-label="Cambiar tema"
        onClick={onToggle}
      >
        <span className={`theme-toggle-track ${isDark ? 'is-on' : ''}`} aria-hidden="true">
          <span />
        </span>
      </button>
    </div>
  );
}
