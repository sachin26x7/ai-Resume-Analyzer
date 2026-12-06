import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

export default function Navbar({
  activeView,
  activeSection,
  onNavigateToSection,
  onOpenHistory,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSectionClick = (event, sectionId) => {
    event.preventDefault();
    setMenuOpen(false);
    onNavigateToSection(sectionId);
  };

  const navItems = [
    { id: 'overview', label: 'Overview' },
    { id: 'features', label: 'Features' },
    { id: 'how-it-works', label: 'How It Works' },
  ];

  return (
    <header className="site-header">
      <div className="site-container header-inner">
        <button
          type="button"
          className="brand-lockup"
          aria-label="ATSInsight home"
          onClick={() => onNavigateToSection('overview')}
        >
          <span className="brand-name"><strong>ATS</strong><span>Insight</span></span>
        </button>

        <nav className={`primary-nav${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
          {navItems.map((item) => {
            const isActive = activeView === 'main' && activeSection === item.id;
            return (
              <a
                key={item.id}
                className={`nav-item${isActive ? ' is-active' : ''}`}
                aria-current={isActive ? 'location' : undefined}
                href={`#${item.id}`}
                onClick={(event) => handleSectionClick(event, item.id)}
              >
                {item.label}
              </a>
            );
          })}
          <button
            type="button"
            className="nav-item analyze-nav-item"
            onClick={() => {
              setMenuOpen(false);
              onNavigateToSection('upload-panel');
            }}
          >
            Analyze Resume
          </button>
        </nav>

        <div className="header-actions">
          <ThemeToggle />
          <button
            type="button"
            className={`nav-item history-nav-item${activeView === 'history' ? ' is-active' : ''}`}
            aria-current={activeView === 'history' ? 'page' : undefined}
            onClick={() => {
              setMenuOpen(false);
              onOpenHistory();
            }}
          >
            History
          </button>
          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <X className="w-4 h-4" aria-hidden="true" strokeWidth={1.85} />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" strokeWidth={1.85} />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
