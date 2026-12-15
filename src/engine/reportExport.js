import { APP_NAME, APP_VERSION } from '../constants/limits.js';

export const EXPORT_SENSITIVE_WARNING =
  'Notice: Exported difference values may contain confidential configuration or payload values from the compared paths. Complete original documents are omitted.';

/**
 * Builds a structured local JSON comparison report without embedding full input documents.
 */
export function buildComparisonReport(comparisonResult, options = {}) {
  if (!comparisonResult || !comparisonResult.ok) {
    throw new Error('Cannot build an export report without a valid comparison result.');
  }

  const timestamp = options.timestamp || comparisonResult.comparedAt || new Date().toISOString();

  return {
    tool: APP_NAME,
    version: APP_VERSION,
    comparedAt: timestamp,
    arrayComparisonStrategy: comparisonResult.arrayComparisonStrategy || 'index',
    isComplete: Boolean(comparisonResult.isComplete),
    warnings: Array.isArray(comparisonResult.warnings) ? [...comparisonResult.warnings] : [],
    privacyNotice: EXPORT_SENSITIVE_WARNING,
    summary: {
      added: comparisonResult.summary.added,
      removed: comparisonResult.summary.removed,
      changed: comparisonResult.summary.changed,
      unchangedLeafValues: comparisonResult.summary.unchanged,
      totalDifferences: comparisonResult.summary.totalDifferences,
    },
    differences: comparisonResult.differences.map((diff) => ({
      path: diff.path,
      changeType: diff.changeType,
      before: diff.before === undefined ? null : diff.before,
      beforePresent: diff.before !== undefined,
      after: diff.after === undefined ? null : diff.after,
      afterPresent: diff.after !== undefined,
    })),
  };
}

/**
 * Serializes the comparison report into formatted UTF-8 JSON text.
 */
export function serializeComparisonReport(comparisonResult, options = {}) {
  const report = buildComparisonReport(comparisonResult, options);
  return JSON.stringify(report, null, 2);
}
