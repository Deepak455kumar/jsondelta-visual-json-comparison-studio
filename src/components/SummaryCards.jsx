import React from 'react';
import { ChangedArrowsIcon, EqualsIcon, MinusIcon, PlusIcon } from './Icons.jsx';

export function SummaryCards({ summary }) {
  const counts = summary || {
    added: 0,
    removed: 0,
    changed: 0,
    unchanged: 0,
  };

  return (
    <section className="hero-summary-row" aria-label="Comparison overview">
      <div className="hero-heading-block">
        <span className="hero-accent-bar" aria-hidden="true" />
        <div>
          <h2 className="hero-title">
            Compare JSON, <span className="hero-title-highlight">Visually</span>
          </h2>
          <p className="hero-subtitle">
            Find what changed, what&apos;s new, and what&apos;s removed — instantly.
          </p>
        </div>
      </div>

      <div className="summary-cards-grid" role="region" aria-label="Comparison summary counts">
        <div className="summary-card summary-card--added" data-testid="summary-added">
          <span className="summary-card-icon">
            <PlusIcon size={17} />
          </span>
          <div className="summary-card-metric">
            <span className="summary-card-count" data-testid="count-added">
              {counts.added}
            </span>
            <span className="summary-card-label">Added</span>
          </div>
        </div>

        <div className="summary-card summary-card--removed" data-testid="summary-removed">
          <span className="summary-card-icon">
            <MinusIcon size={17} />
          </span>
          <div className="summary-card-metric">
            <span className="summary-card-count" data-testid="count-removed">
              {counts.removed}
            </span>
            <span className="summary-card-label">Removed</span>
          </div>
        </div>

        <div className="summary-card summary-card--changed" data-testid="summary-changed">
          <span className="summary-card-icon">
            <ChangedArrowsIcon size={17} />
          </span>
          <div className="summary-card-metric">
            <span className="summary-card-count" data-testid="count-changed">
              {counts.changed}
            </span>
            <span className="summary-card-label">Changed</span>
          </div>
        </div>

        <div className="summary-card summary-card--unchanged" data-testid="summary-unchanged">
          <span className="summary-card-icon">
            <EqualsIcon size={17} />
          </span>
          <div className="summary-card-metric">
            <span className="summary-card-count" data-testid="count-unchanged">
              {counts.unchanged}
            </span>
            <span className="summary-card-label">Unchanged</span>
          </div>
        </div>
      </div>
    </section>
  );
}
