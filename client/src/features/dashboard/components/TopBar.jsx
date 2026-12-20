import { useEffect, useRef, useState } from 'react';
import ThemeToggle from './ThemeToggle';

export default function TopBar({ activePage, firstName, userName, theme, onToggleTheme, onLogout, loggingOut }) {
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);
  const userMenuTriggerRef = useRef(null);

  useEffect(() => {
    if (!isUserMenuOpen) {
      return undefined;
    }

    const closeOnOutsideClick = (event) => {
      if (!userMenuRef.current?.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
    };

    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setIsUserMenuOpen(false);
        userMenuTriggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);

    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isUserMenuOpen]);

  return (
    <header className="topbar">
      <div className="breadcrumb"><span>MI ESPACIO</span><span className="breadcrumb-divider">/</span><strong>{activePage}</strong></div>
      <div className="topbar-right">
        <ThemeToggle className="topbar-theme-toggle" theme={theme} onToggle={onToggleTheme} />
        <div className="topbar-user-menu" ref={userMenuRef}>
          <button
            ref={userMenuTriggerRef}
            className="topbar-user-trigger"
            type="button"
            aria-label={`Menú de usuario de ${userName}`}
            aria-expanded={isUserMenuOpen}
            onClick={() => setIsUserMenuOpen((isOpen) => !isOpen)}
            disabled={loggingOut}
          >
            <span className="topbar-avatar">{firstName.slice(0, 1).toUpperCase()}</span>
            <svg className="topbar-user-chevron" viewBox="0 0 16 16" aria-hidden="true">
              <path d="m4 6 4 4 4-4" />
            </svg>
          </button>
          {isUserMenuOpen && (
            <div className="user-dropdown">
              <span className="user-dropdown-name">{userName}</span>
              <button
                className="user-dropdown-logout"
                type="button"
                onClick={onLogout}
                disabled={loggingOut}
                aria-busy={loggingOut}
              >
                {loggingOut && <span className="button-spinner" aria-hidden="true" />}
                {loggingOut ? 'Cerrando sesión…' : 'Cerrar sesión'}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
