import { Moon, Sparkles, Sun } from 'lucide-react';
import { CURRENT_YEAR } from '../data/cardConfig';

export function Header({ theme, onToggleTheme }) {
  const isDark = theme === 'dark';

  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <Sparkles size={19} strokeWidth={2} />
          </div>
          <div className="brand-text">
            <span className="brand-title">New Year {CURRENT_YEAR}</span>
            <span className="brand-subtitle">Wish Card Studio</span>
          </div>
        </div>

        <button
          type="button"
          className="theme-toggle"
          onClick={onToggleTheme}
          aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
          title={`Switch to ${isDark ? 'light' : 'dark'} theme`}
        >
          <span className="theme-toggle-thumb" aria-hidden="true">
            {isDark ? <Moon size={16} strokeWidth={2.2} /> : <Sun size={16} strokeWidth={2.2} />}
          </span>
          <span className="theme-toggle-label">{isDark ? 'Dark' : 'Light'}</span>
        </button>
      </div>
    </header>
  );
}
