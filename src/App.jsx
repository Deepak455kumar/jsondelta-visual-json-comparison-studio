import React, { useEffect, useRef, useState } from 'react';
import { DEFAULT_EXAMPLE_ID, getExampleById } from './constants/examples.js';
import { THEME_STORAGE_KEY } from './constants/limits.js';
import { compareJsonStrings } from './engine/compareJson.js';
import {
  EXPORT_SENSITIVE_WARNING,
  serializeComparisonReport,
} from './engine/reportExport.js';
import { AboutModal } from './components/AboutModal.jsx';
import { AmbientWaves } from './components/AmbientWaves.jsx';
import { PlayIcon, SwapHorizontalIcon } from './components/Icons.jsx';
import { JsonEditorPanel } from './components/JsonEditorPanel.jsx';
import { ResultsSection } from './components/ResultsSection.jsx';
import { SummaryCards } from './components/SummaryCards.jsx';
import { TopNav } from './components/TopNav.jsx';

function readInitialTheme() {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'dark' || attr === 'light') {
      return attr;
    }
  }
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
  } catch (_err) {
    // Ignore restricted storage environments
  }
  return 'light';
}

export default function App() {
  const initialExample = getExampleById(DEFAULT_EXAMPLE_ID);
  const initialComparison = compareJsonStrings(
    initialExample.original,
    initialExample.modified
  );

  const [theme, setTheme] = useState(readInitialTheme);
  const [activeExampleId, setActiveExampleId] = useState(DEFAULT_EXAMPLE_ID);

  const [originalText, setOriginalText] = useState(initialExample.original);
  const [modifiedText, setModifiedText] = useState(initialExample.modified);
  const [originalFileName, setOriginalFileName] = useState('');
  const [modifiedFileName, setModifiedFileName] = useState('');

  const [validationErrors, setValidationErrors] = useState({
    original: null,
    modified: null,
  });
  const [uploadErrors, setUploadErrors] = useState({
    original: null,
    modified: null,
  });

  const [comparisonResult, setComparisonResult] = useState(
    initialComparison.ok ? initialComparison.result : null
  );
  const [isStale, setIsStale] = useState(false);

  const [activeView, setActiveView] = useState('diff');
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [aboutOpen, setAboutOpen] = useState(false);

  const feedbackTimerRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (_err) {
      // Ignore storage write failures
    }
  }, [theme]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  function showTemporaryFeedback(message) {
    setFeedbackMessage(message);
    if (feedbackTimerRef.current) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedbackMessage('');
    }, 4500);
  }

  function handleToggleTheme() {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }

  function runComparison(leftSource = originalText, rightSource = modifiedText) {
    setUploadErrors({ original: null, modified: null });
    const outcome = compareJsonStrings(leftSource, rightSource);

    if (!outcome.ok) {
      setValidationErrors(outcome.errors);
      setIsStale(false);
      return false;
    }

    setValidationErrors({ original: null, modified: null });
    setComparisonResult(outcome.result);
    setIsStale(false);
    return true;
  }

  function handleOriginalChange(nextValue) {
    setOriginalText(nextValue);
    setUploadErrors((prev) => ({ ...prev, original: null }));
    if (validationErrors.original) {
      setValidationErrors((prev) => ({ ...prev, original: null }));
    }
    if (comparisonResult) {
      setIsStale(true);
    }
  }

  function handleModifiedChange(nextValue) {
    setModifiedText(nextValue);
    setUploadErrors((prev) => ({ ...prev, modified: null }));
    if (validationErrors.modified) {
      setValidationErrors((prev) => ({ ...prev, modified: null }));
    }
    if (comparisonResult) {
      setIsStale(true);
    }
  }

  function handleClearOriginal() {
    setOriginalText('');
    setOriginalFileName('');
    setValidationErrors((prev) => ({ ...prev, original: null }));
    setUploadErrors((prev) => ({ ...prev, original: null }));
    setComparisonResult(null);
    setIsStale(false);
  }

  function handleClearModified() {
    setModifiedText('');
    setModifiedFileName('');
    setValidationErrors((prev) => ({ ...prev, modified: null }));
    setUploadErrors((prev) => ({ ...prev, modified: null }));
    setComparisonResult(null);
    setIsStale(false);
  }

  function handleSwapEditors() {
    const nextOriginal = modifiedText;
    const nextModified = originalText;
    const nextOriginalFile = modifiedFileName;
    const nextModifiedFile = originalFileName;

    setOriginalText(nextOriginal);
    setModifiedText(nextModified);
    setOriginalFileName(nextOriginalFile);
    setModifiedFileName(nextModifiedFile);
    setUploadErrors({ original: null, modified: null });

    if (nextOriginal.trim() && nextModified.trim()) {
      runComparison(nextOriginal, nextModified);
    } else {
      setComparisonResult(null);
      setIsStale(false);
    }
  }

  function handleLoadExample(exampleId = DEFAULT_EXAMPLE_ID) {
    const selected = getExampleById(exampleId);
    setActiveExampleId(selected.id);
    setOriginalText(selected.original);
    setModifiedText(selected.modified);
    setOriginalFileName('');
    setModifiedFileName('');
    setFilterType('all');
    setSearchQuery('');
    setUploadErrors({ original: null, modified: null });
    runComparison(selected.original, selected.modified);
    showTemporaryFeedback(`Loaded synthetic example: ${selected.name}`);
  }

  function handleOriginalFileLoaded(content, name) {
    setOriginalText(content);
    setOriginalFileName(name);
    setUploadErrors((prev) => ({ ...prev, original: null }));
    setValidationErrors((prev) => ({ ...prev, original: null }));
    if (modifiedText.trim()) {
      runComparison(content, modifiedText);
    } else {
      setIsStale(Boolean(comparisonResult));
    }
  }

  function handleModifiedFileLoaded(content, name) {
    setModifiedText(content);
    setModifiedFileName(name);
    setUploadErrors((prev) => ({ ...prev, modified: null }));
    setValidationErrors((prev) => ({ ...prev, modified: null }));
    if (originalText.trim()) {
      runComparison(originalText, content);
    } else {
      setIsStale(Boolean(comparisonResult));
    }
  }

  async function handleCopyEditorText(text, label) {
    if (!text) {
      showTemporaryFeedback(`${label} is empty — nothing to copy.`);
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      showTemporaryFeedback(`Copied ${label} to clipboard.`);
    } catch (_err) {
      showTemporaryFeedback(`Clipboard permission unavailable in this browser context.`);
    }
  }

  async function handleCopyReport() {
    if (!comparisonResult) {
      return;
    }
    try {
      const serialized = serializeComparisonReport(comparisonResult);
      await navigator.clipboard.writeText(serialized);
      showTemporaryFeedback(`Copied JSON report to clipboard. ${EXPORT_SENSITIVE_WARNING}`);
    } catch (_err) {
      showTemporaryFeedback('Could not copy report automatically. Use Export Report instead.');
    }
  }

  function handleExportReport() {
    if (!comparisonResult) {
      return;
    }
    const serialized = serializeComparisonReport(comparisonResult);
    const blob = new Blob([serialized], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const safeStamp = (comparisonResult.comparedAt || new Date().toISOString())
      .replace(/[:.]/g, '-')
      .replace('T', '_')
      .slice(0, 19);

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `jsondelta-report-${safeStamp}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showTemporaryFeedback(`Exported local report. ${EXPORT_SENSITIVE_WARNING}`);
  }

  const hasValidationErrors = Boolean(
    validationErrors.original ||
      validationErrors.modified ||
      uploadErrors.original ||
      uploadErrors.modified
  );

  return (
    <div className="app-shell">
      <AmbientWaves />

      <TopNav
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onCompare={() => runComparison()}
        activeExampleId={activeExampleId}
        onLoadExample={handleLoadExample}
        onOpenAbout={() => setAboutOpen(true)}
      />

      <main className="studio-main">
        <SummaryCards summary={comparisonResult ? comparisonResult.summary : null} />

        <div className="editors-workspace-grid">
          <JsonEditorPanel
            side="original"
            title="Original JSON"
            value={originalText}
            fileName={originalFileName}
            validationError={validationErrors.original}
            uploadError={uploadErrors.original}
            onChange={handleOriginalChange}
            onClear={handleClearOriginal}
            onFileLoaded={handleOriginalFileLoaded}
            onFileError={(msg) =>
              setUploadErrors((prev) => ({ ...prev, original: msg }))
            }
            onCopyText={handleCopyEditorText}
          />

          <div className="center-compare-column">
            <button
              type="button"
              className="swap-editors-btn"
              onClick={handleSwapEditors}
              aria-label="Swap Original and Modified JSON"
              title="Swap Original and Modified JSON"
              data-testid="swap-editors-btn"
            >
              <SwapHorizontalIcon size={18} />
            </button>

            <button
              type="button"
              className="compare-cta-btn"
              onClick={() => runComparison()}
              data-testid="compare-cta-btn"
            >
              <span>Compare</span>
              <PlayIcon size={18} />
            </button>
          </div>

          <JsonEditorPanel
            side="modified"
            title="Modified JSON"
            value={modifiedText}
            fileName={modifiedFileName}
            validationError={validationErrors.modified}
            uploadError={uploadErrors.modified}
            onChange={handleModifiedChange}
            onClear={handleClearModified}
            onFileLoaded={handleModifiedFileLoaded}
            onFileError={(msg) =>
              setUploadErrors((prev) => ({ ...prev, modified: msg }))
            }
            onCopyText={handleCopyEditorText}
          />
        </div>

        <ResultsSection
          comparisonResult={comparisonResult}
          activeView={activeView}
          onChangeView={setActiveView}
          filterType={filterType}
          onChangeFilterType={setFilterType}
          searchQuery={searchQuery}
          onChangeSearchQuery={setSearchQuery}
          onResetFilters={() => {
            setFilterType('all');
            setSearchQuery('');
          }}
          isStale={isStale}
          hasValidationErrors={hasValidationErrors}
          feedbackMessage={feedbackMessage}
          onCopyReport={handleCopyReport}
          onExportReport={handleExportReport}
        />
      </main>

      <AboutModal isOpen={aboutOpen} onClose={() => setAboutOpen(false)} />
    </div>
  );
}
