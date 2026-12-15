import React, { useEffect, useRef } from 'react';
import {
  APP_NAME,
  APP_VERSION,
  MAX_FILE_BYTES,
  MAX_NESTING_DEPTH,
  MAX_REPORTED_DIFFS,
} from '../constants/limits.js';

export function AboutModal({ isOpen, onClose }) {
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    if (closeBtnRef.current) {
      closeBtnRef.current.focus();
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-modal-title"
        data-testid="about-modal"
      >
        <div className="modal-header">
          <h2 id="about-modal-title" className="modal-title">
            {APP_NAME} v{APP_VERSION}
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            className="btn-pill"
            onClick={onClose}
            data-testid="close-about-btn"
          >
            Close
          </button>
        </div>

        <div>
          <h3 className="modal-section-title">Local-Only Privacy &amp; Security</h3>
          <p className="modal-body-text">
            All JSON parsing, structural comparison, and report generation happen 100% locally in
            your browser. Pasted or uploaded JSON is never transmitted to any server and is never
            saved to <code>localStorage</code>. Only your Light/Dark theme preference is stored.
          </p>
        </div>

        <div>
          <h3 className="modal-section-title">Comparison Semantics</h3>
          <p className="modal-body-text">
            Object keys are compared independently of key order using own-property checks safe
            against <code>__proto__</code>, <code>constructor</code>, and <code>prototype</code>{' '}
            keys. Missing properties are distinguished from explicit <code>null</code> values.
            Arrays are compared by index in v{APP_VERSION}. Unchanged counts reflect unchanged
            primitive and <code>null</code> leaf values without double-counting parent containers.
          </p>
        </div>

        <div>
          <h3 className="modal-section-title">Known MVP Bounds &amp; Numeric Precision</h3>
          <p className="modal-body-text">
            Standard browser <code>JSON.parse</code> (IEEE-754 double-precision numbers) is used;
            integers outside <code>±9,007,199,254,740,991</code> or high-precision decimals may lose
            precision during parsing. Safety bounds: {Math.round(MAX_FILE_BYTES / 1024)} KiB per
            file, {MAX_NESTING_DEPTH} nesting levels, and {MAX_REPORTED_DIFFS.toLocaleString()}{' '}
            displayed differences.
          </p>
        </div>
      </div>
    </div>
  );
}
