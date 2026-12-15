import React, { useEffect, useRef, useState } from 'react';
import { APP_NAME, APP_SUBTITLE } from '../constants/limits.js';
import { JSON_EXAMPLES } from '../constants/examples.js';
import {
  BracesIcon,
  ChevronDownIcon,
  CompareNavIcon,
  InfoIcon,
  LayersIcon,
  MoonIcon,
  SunIcon,
} from './Icons.jsx';

export function TopNav({
  theme,
  onToggleTheme,
  onCompare,
  activeExampleId,
  onLoadExample,
  onOpenAbout,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pickerRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) {
      return undefined;
    }

    function handleOutsideClick(event) {
      if (pickerRef.current && !pickerRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const isDark = theme === 'dark';

  return (
    <header className="top-nav-wrapper">
      <div className="top-nav">
        <div className="brand-group">
          <span className="brand-logo-badge" aria-hidden="true">
            <BracesIcon size={18} />
          </span>
          <h1 className="brand-title">
            JSON<span className="brand-title-accent">Delta</span>
          </h1>
          <span className="brand-divider" aria-hidden="true" />
          <span className="brand-subtitle">{APP_SUBTITLE}</span>
        </div>

        <nav className="nav-actions" aria-label={`${APP_NAME} primary controls`}>
          <button
            type="button"
            className="btn-pill btn-pill-primary"
            onClick={onCompare}
            data-testid="nav-compare-btn"
          >
            <CompareNavIcon size={15} />
            <span>Compare</span>
          </button>

          <div className="example-picker-wrapper" ref={pickerRef}>
            <button
              type="button"
              className="btn-pill"
              onClick={() => onLoadExample(activeExampleId)}
              data-testid="load-example-btn"
            >
              <LayersIcon size={15} />
              <span>Load Example</span>
            </button>
            <button
              type="button"
              className="btn-icon-circle"
              style={{ marginLeft: '0.25rem', width: '2rem', height: '2.25rem' }}
              aria-label="Choose example preset"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              data-testid="examples-menu-btn"
            >
              <ChevronDownIcon size={14} />
            </button>

            {menuOpen && (
              <div className="example-dropdown-popover" role="menu" aria-label="Synthetic JSON examples">
                {JSON_EXAMPLES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    className={`example-option-btn ${item.id === activeExampleId ? 'is-active' : ''}`}
                    onClick={() => {
                      onLoadExample(item.id);
                      setMenuOpen(false);
                    }}
                  >
                    <span className="example-option-title">{item.name}</span>
                    <span className="example-option-desc">{item.description}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            className="btn-pill"
            onClick={onOpenAbout}
            data-testid="about-btn"
          >
            <InfoIcon size={15} />
            <span>About</span>
          </button>

          <button
            type="button"
            className="btn-icon-circle"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={isDark}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            data-testid="theme-toggle-btn"
          >
            {isDark ? <MoonIcon size={17} /> : <SunIcon size={18} />}
          </button>
        </nav>
      </div>
    </header>
  );
}
