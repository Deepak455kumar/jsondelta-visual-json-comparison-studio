import React from 'react';
import { CHANGE_TYPES } from '../engine/compareJson.js';
import { EXPORT_SENSITIVE_WARNING } from '../engine/reportExport.js';
import {
  ChangedArrowsIcon,
  ChartSummaryIcon,
  CopyIcon,
  DownloadIcon,
  EqualsIcon,
  FilterFunnelIcon,
  InfoIcon,
  ListDiffIcon,
  MinusIcon,
  PlusIcon,
  SearchIcon,
} from './Icons.jsx';

function ChangeTypeBadge({ changeType }) {
  if (changeType === CHANGE_TYPES.ADDED) {
    return (
      <span className="change-badge change-badge--added">
        <PlusIcon size={13} />
        <span>Added</span>
      </span>
    );
  }
  if (changeType === CHANGE_TYPES.REMOVED) {
    return (
      <span className="change-badge change-badge--removed">
        <MinusIcon size={13} />
        <span>Removed</span>
      </span>
    );
  }
  if (changeType === CHANGE_TYPES.CHANGED) {
    return (
      <span className="change-badge change-badge--changed">
        <ChangedArrowsIcon size={13} />
        <span>Changed</span>
      </span>
    );
  }
  return (
    <span className="change-badge change-badge--unchanged">
      <EqualsIcon size={13} />
      <span>Unchanged</span>
    </span>
  );
}

function getBeforeValueClass(diff) {
  if (diff.beforeKind === 'missing') {
    return 'diff-value-missing';
  }
  if (diff.beforeKind === 'number') {
    return 'diff-value-number-before';
  }
  if (diff.beforeKind === 'boolean') {
    return 'diff-value-bool';
  }
  return 'diff-value-before';
}

function getAfterValueClass(diff) {
  if (diff.afterKind === 'missing') {
    return 'diff-value-missing';
  }
  if (diff.changeType === CHANGE_TYPES.CHANGED && diff.afterKind === 'boolean') {
    return 'diff-value-bool';
  }
  return 'diff-value-after';
}

export function ResultsSection({
  comparisonResult,
  activeView,
  onChangeView,
  filterType,
  onChangeFilterType,
  searchQuery,
  onChangeSearchQuery,
  onResetFilters,
  isStale,
  hasValidationErrors,
  feedbackMessage,
  onCopyReport,
  onExportReport,
}) {
  const allDifferences = comparisonResult ? comparisonResult.differences : [];

  const filteredDifferences = allDifferences.filter((item) => {
    const matchesType = filterType === 'all' || item.changeType === filterType;
    if (!matchesType) {
      return false;
    }
    if (!searchQuery.trim()) {
      return true;
    }
    return item.path.toLowerCase().includes(searchQuery.trim().toLowerCase());
  });

  const hasActiveFilters = filterType !== 'all' || searchQuery.trim().length > 0;

  return (
    <section className="glass-panel results-card" aria-label="Comparison results">
      <div className="results-toolbar">
        <div className="view-tabs" role="tablist" aria-label="Result display view">
          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'diff'}
            className={`btn-pill ${activeView === 'diff' ? 'btn-pill-primary' : ''}`}
            onClick={() => onChangeView('diff')}
            data-testid="tab-diff-view"
          >
            <ListDiffIcon size={15} />
            <span>Diff View</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'summary'}
            className={`btn-pill ${activeView === 'summary' ? 'btn-pill-primary' : ''}`}
            onClick={() => onChangeView('summary')}
            data-testid="tab-summary-view"
          >
            <ChartSummaryIcon size={15} />
            <span>Summary</span>
          </button>
        </div>

        <div className="filter-controls-group">
          <div className="search-input-shell">
            <span className="search-input-icon">
              <SearchIcon size={15} />
            </span>
            <input
              type="search"
              className="search-path-input"
              placeholder="Search a JSON path..."
              aria-label="Search a JSON path"
              value={searchQuery}
              onChange={(e) => onChangeSearchQuery(e.target.value)}
              data-testid="search-path-input"
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => onChangeSearchQuery('')}
                aria-label="Clear path search"
              >
                ×
              </button>
            )}
          </div>

          <div className="filter-select-shell">
            <span className="filter-select-icon">
              <FilterFunnelIcon size={14} />
            </span>
            <select
              className="filter-type-select"
              aria-label="Filter changes by type"
              value={filterType}
              onChange={(e) => onChangeFilterType(e.target.value)}
              data-testid="filter-type-select"
            >
              <option value="all">All Changes</option>
              <option value="added">Added</option>
              <option value="removed">Removed</option>
              <option value="changed">Changed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Live Comparison Status Strip */}
      <div
        className={`status-strip ${isStale ? 'status-strip--stale' : ''}`}
        role="status"
        aria-live="polite"
        data-testid="comparison-status-strip"
      >
        {hasValidationErrors ? (
          <span>
            Validation failed. Fix the highlighted JSON syntax or file issue above and click{' '}
            <strong>Compare</strong>.
          </span>
        ) : !comparisonResult ? (
          <span>Enter or upload Original and Modified JSON, then click Compare.</span>
        ) : isStale ? (
          <span>
            Editor text changed since the last run. Click <strong>Compare</strong> to refresh
            results.
          </span>
        ) : comparisonResult.isIdentical ? (
          <span>
            <strong>0 differences found</strong> — documents are structurally identical (
            {comparisonResult.summary.unchanged} unchanged leaf values).
          </span>
        ) : (
          <span>
            Showing <strong>{filteredDifferences.length}</strong> of{' '}
            <strong>{comparisonResult.summary.totalDifferences}</strong> total{' '}
            {comparisonResult.summary.totalDifferences === 1 ? 'difference' : 'differences'} (
            {comparisonResult.summary.unchanged} unchanged leaf{' '}
            {comparisonResult.summary.unchanged === 1 ? 'value' : 'values'}).
          </span>
        )}
      </div>

      {/* Incomplete / Complexity Limit Warning */}
      {comparisonResult && !comparisonResult.isComplete && (
        <div className="warning-banner" role="alert" data-testid="incomplete-result-warning">
          <strong>Incomplete Comparison Warning:</strong>{' '}
          {comparisonResult.warnings.join(' ')}
        </div>
      )}

      {feedbackMessage && (
        <div className="feedback-toast" role="status" aria-live="polite" data-testid="action-feedback">
          {feedbackMessage}
        </div>
      )}

      {/* Main Content Area: Diff Table vs Summary View */}
      {!comparisonResult ? (
        <div className="empty-state-box" data-testid="awaiting-comparison-state">
          <h3 className="empty-state-title">Ready to Compare JSON</h3>
          <p className="empty-state-desc">
            Paste, type, upload two <code>.json</code> files, or select <strong>Load Example</strong>{' '}
            to inspect added, removed, and changed JSON paths.
          </p>
        </div>
      ) : activeView === 'summary' ? (
        <div className="summary-view-panel" data-testid="summary-view-panel">
          <div className="summary-detail-card">
            <h3 className="summary-detail-title">Difference Breakdown</h3>
            <ul className="summary-detail-list">
              <li className="summary-detail-row">
                <span>Total Differences</span>
                <strong>{comparisonResult.summary.totalDifferences}</strong>
              </li>
              <li className="summary-detail-row">
                <span>Added Paths</span>
                <strong>{comparisonResult.summary.added}</strong>
              </li>
              <li className="summary-detail-row">
                <span>Removed Paths</span>
                <strong>{comparisonResult.summary.removed}</strong>
              </li>
              <li className="summary-detail-row">
                <span>Changed Values</span>
                <strong>{comparisonResult.summary.changed}</strong>
              </li>
              <li className="summary-detail-row">
                <span>Unchanged Leaf Values</span>
                <strong>{comparisonResult.summary.unchanged}</strong>
              </li>
            </ul>
          </div>

          <div className="summary-detail-card">
            <h3 className="summary-detail-title">Comparison Semantics</h3>
            <ul className="summary-detail-list">
              <li className="summary-detail-row">
                <span>Original Root Kind</span>
                <strong className="mono-text">{comparisonResult.rootKinds.original}</strong>
              </li>
              <li className="summary-detail-row">
                <span>Modified Root Kind</span>
                <strong className="mono-text">{comparisonResult.rootKinds.modified}</strong>
              </li>
              <li className="summary-detail-row">
                <span>Object Key Ordering</span>
                <strong>Order-independent</strong>
              </li>
              <li className="summary-detail-row">
                <span>Array Comparison</span>
                <strong>By index (v0.1.0)</strong>
              </li>
              <li className="summary-detail-row">
                <span>Traversal Completeness</span>
                <strong>{comparisonResult.isComplete ? 'Complete' : 'Partial (limit hit)'}</strong>
              </li>
            </ul>
          </div>

          <div className="summary-detail-card">
            <h3 className="summary-detail-title">Privacy &amp; Numeric Notes</h3>
            <p className="modal-body-text">
              All validation, diffing, and report generation execute locally in your browser memory.
              Standard JavaScript IEEE-754 JSON parsing applies to numeric values beyond{' '}
              <code>Number.MAX_SAFE_INTEGER</code>.
            </p>
          </div>
        </div>
      ) : comparisonResult.isIdentical ? (
        <div className="empty-state-box" data-testid="zero-diff-state">
          <h3 className="empty-state-title">No Structural Differences Detected</h3>
          <p className="empty-state-desc">
            Original JSON and Modified JSON are semantically equal across{' '}
            <strong>{comparisonResult.summary.unchanged}</strong> primitive/null leaf{' '}
            {comparisonResult.summary.unchanged === 1 ? 'value' : 'values'}. Key order and
            whitespace formatting differences are ignored.
          </p>
        </div>
      ) : filteredDifferences.length === 0 ? (
        <div className="empty-state-box" data-testid="no-filter-matches-state">
          <h3 className="empty-state-title">No Matching Differences</h3>
          <p className="empty-state-desc">
            No comparison rows match the current filter (<code>{filterType}</code>)
            {searchQuery.trim() ? (
              <>
                {' '}
                and path query (<code>{searchQuery.trim()}</code>)
              </>
            ) : null}
            . Underlying comparison results remain unchanged.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              className="btn-pill"
              onClick={onResetFilters}
              data-testid="reset-filters-btn"
            >
              Reset Search &amp; Filter
            </button>
          )}
        </div>
      ) : (
        <div className="diff-table-container">
          <table className="diff-table" aria-label="JSON differences table" data-testid="diff-table">
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">JSON Path</th>
                <th scope="col">Change Type</th>
                <th scope="col">Original Value</th>
                <th scope="col">Modified Value</th>
              </tr>
            </thead>
            <tbody>
              {filteredDifferences.map((diff, index) => (
                <tr
                  key={diff.id}
                  className={`diff-row diff-row--${diff.changeType}`}
                  data-testid="diff-table-row"
                >
                  <td className="mono-text">{index + 1}</td>
                  <td className="diff-path-cell mono-text" data-testid="diff-row-path">
                    {diff.path}
                  </td>
                  <td data-testid="diff-row-type">
                    <ChangeTypeBadge changeType={diff.changeType} />
                  </td>
                  <td className="diff-value-cell mono-text" data-testid="diff-row-original">
                    <div className="diff-value-with-arrow">
                      <span className={getBeforeValueClass(diff)}>{diff.beforeText}</span>
                      <span className="diff-inline-arrow" aria-hidden="true">
                        →
                      </span>
                    </div>
                  </td>
                  <td className="diff-value-cell mono-text" data-testid="diff-row-modified">
                    <span className={getAfterValueClass(diff)}>{diff.afterText}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Footer with Privacy Indicator & Export Controls */}
      <div className="results-footer">
        <div className="privacy-footnote">
          <InfoIcon size={15} />
          <span>
            Array comparison: by index &nbsp;•&nbsp; Your data stays in your browser &nbsp;•&nbsp; No
            data is sent to any server.
          </span>
        </div>

        <div className="export-actions-group">
          <button
            type="button"
            className="btn-pill"
            onClick={onCopyReport}
            disabled={!comparisonResult}
            data-testid="copy-result-btn"
          >
            <CopyIcon size={15} />
            <span>Copy Result</span>
          </button>

          <button
            type="button"
            className="btn-pill btn-pill-primary"
            onClick={onExportReport}
            disabled={!comparisonResult}
            data-testid="export-report-btn"
          >
            <DownloadIcon size={15} />
            <span>Export Report</span>
          </button>
        </div>

        <p className="export-privacy-note" data-testid="export-sensitive-warning">
          {EXPORT_SENSITIVE_WARNING}
        </p>
      </div>
    </section>
  );
}
