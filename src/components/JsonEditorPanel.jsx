import React, { useId, useMemo, useRef } from 'react';
import { MAX_FILE_BYTES, SYNTAX_HIGHLIGHT_CHAR_LIMIT } from '../constants/limits.js';
import { tokenizeJsonLine } from '../engine/tokenizeJson.js';
import { CopyIcon, FileJsonIcon, TrashIcon, UploadIcon } from './Icons.jsx';

export function JsonEditorPanel({
  side,
  title,
  value,
  fileName,
  validationError,
  uploadError,
  onChange,
  onClear,
  onFileLoaded,
  onFileError,
  onCopyText,
}) {
  const textareaId = useId();
  const fileInputRef = useRef(null);
  const gutterRef = useRef(null);
  const highlightRef = useRef(null);

  const lines = useMemo(() => (value ? value.split('\n') : ['']), [value]);
  const lineCount = Math.max(lines.length, 1);
  const useHighlighting = value.length <= SYNTAX_HIGHLIGHT_CHAR_LIMIT;

  const tokenizedLines = useMemo(() => {
    if (!useHighlighting) {
      return [];
    }
    return lines.map((line) => tokenizeJsonLine(line));
  }, [lines, useHighlighting]);

  function handleScroll(event) {
    const { scrollTop, scrollLeft } = event.currentTarget;
    if (gutterRef.current) {
      gutterRef.current.scrollTop = scrollTop;
    }
    if (highlightRef.current) {
      highlightRef.current.scrollTop = scrollTop;
      highlightRef.current.scrollLeft = scrollLeft;
    }
  }

  async function handleFileSelection(event) {
    const file = event.target.files && event.target.files[0];
    // Reset input value so selecting the same file again still triggers onChange
    event.target.value = '';

    if (!file) {
      return;
    }

    if (!/\.json$/i.test(file.name)) {
      onFileError(
        `Only .json files are supported. "${file.name}" does not have a .json extension.`
      );
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      const maxKiB = Math.round(MAX_FILE_BYTES / 1024);
      const actualKiB = (file.size / 1024).toFixed(1);
      onFileError(
        `File "${file.name}" (${actualKiB} KiB) exceeds the ${maxKiB} KiB upload limit.`
      );
      return;
    }

    try {
      const arrayBuffer = await file.arrayBuffer();
      const decoder = new TextDecoder('utf-8', { fatal: true });
      const decodedText = decoder.decode(arrayBuffer);
      onFileLoaded(decodedText, file.name);
    } catch (_err) {
      onFileError(
        `Could not read "${file.name}" as valid UTF-8 text. Ensure the file is UTF-8 encoded JSON.`
      );
    }
  }

  const activeError = uploadError
    ? { message: uploadError, hint: null }
    : validationError;

  return (
    <section className="glass-panel editor-card" aria-labelledby={`${textareaId}-heading`}>
      <div className="editor-card-header">
        <div className="editor-title-group">
          <span className="editor-file-icon">
            <FileJsonIcon size={18} />
          </span>
          <label
            id={`${textareaId}-heading`}
            htmlFor={textareaId}
            className="editor-panel-title"
          >
            {title}
          </label>
          {fileName && (
            <span
              className="uploaded-file-badge"
              title={`Loaded file: ${fileName}`}
              data-testid={`${side}-filename-badge`}
            >
              {fileName}
            </span>
          )}
        </div>

        <div className="editor-toolbar">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="sr-only"
            aria-label={`Upload ${title} file`}
            onChange={handleFileSelection}
            data-testid={`${side}-file-input`}
          />
          <button
            type="button"
            className="editor-tool-btn"
            onClick={() => fileInputRef.current && fileInputRef.current.click()}
            aria-label={`Upload ${title}`}
            title={`Upload .json file (max 512 KiB)`}
            data-testid={`${side}-upload-btn`}
          >
            <UploadIcon size={15} />
          </button>

          <button
            type="button"
            className="editor-tool-btn"
            onClick={() => onCopyText(value, title)}
            aria-label={`Copy ${title}`}
            title={`Copy ${title}`}
            data-testid={`${side}-copy-btn`}
          >
            <CopyIcon size={15} />
          </button>

          <button
            type="button"
            className="editor-tool-btn"
            onClick={onClear}
            aria-label={`Clear ${title}`}
            title={`Clear ${title}`}
            data-testid={`${side}-clear-btn`}
          >
            <TrashIcon size={15} />
          </button>
        </div>
      </div>

      <div className={`editor-frame ${activeError ? 'has-error' : ''}`}>
        <div className="editor-gutter mono-text" ref={gutterRef} aria-hidden="true">
          {Array.from({ length: lineCount }, (_, idx) => (
            <div key={idx + 1} className="editor-gutter-line">
              {idx + 1}
            </div>
          ))}
        </div>

        <div className="editor-stage">
          {useHighlighting && (
            <pre
              className="json-editor-highlight"
              ref={highlightRef}
              aria-hidden="true"
            >
              {tokenizedLines.map((lineTokens, lineIndex) => (
                <React.Fragment key={lineIndex}>
                  {lineTokens.map((tok, tokIndex) =>
                    tok.type === 'whitespace' ? (
                      tok.value
                    ) : (
                      <span key={tokIndex} className={`tok-${tok.type}`}>
                        {tok.value}
                      </span>
                    )
                  )}
                  {lineIndex < tokenizedLines.length - 1 ? '\n' : ''}
                </React.Fragment>
              ))}
            </pre>
          )}

          <textarea
            id={textareaId}
            className={`json-editor-textarea ${useHighlighting ? '' : 'is-plain-mode'}`}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onScroll={handleScroll}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            wrap="off"
            placeholder={`Paste or type ${title} here...`}
            aria-invalid={Boolean(activeError)}
            data-testid={`${side}-editor-textarea`}
          />
        </div>
      </div>

      {activeError && (
        <div
          className="editor-error-banner"
          role="alert"
          data-testid={`${side}-error-alert`}
        >
          <span className="editor-error-title">{activeError.message}</span>
          {activeError.hint && <span className="editor-error-hint">{activeError.hint}</span>}
        </div>
      )}
    </section>
  );
}
