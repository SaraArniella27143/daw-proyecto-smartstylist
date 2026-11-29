export default function ThemeToggle({ theme, onToggle, className = '' }) {
  const isDark = theme === 'dark';

  return (
    <button
      className={`theme-toggle ${className}`.trim()}
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Cambiar tema"
      onClick={onToggle}
    >
      <span className="theme-toggle-icon" aria-hidden="true">{isDark ? '☾' : '☼'}</span>
      <span className={`theme-toggle-track ${isDark ? 'is-on' : ''}`} aria-hidden="true">
        <span />
      </span>
    </button>
  );
}
