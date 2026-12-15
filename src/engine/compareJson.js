import {
  MAX_INPUT_BYTES,
  MAX_NESTING_DEPTH,
  MAX_REPORTED_DIFFS,
  MAX_VISITED_NODES,
} from '../constants/limits.js';
import { appendIndexPath, appendPropertyPath, ROOT_PATH } from './pathUtils.js';
import { validateJsonInput } from './validateJson.js';

const hasOwn = Object.prototype.hasOwnProperty;

export const CHANGE_TYPES = Object.freeze({
  ADDED: 'added',
  REMOVED: 'removed',
  CHANGED: 'changed',
  UNCHANGED: 'unchanged',
});

/**
 * Determines the exact structural JSON kind of a parsed value.
 */
export function getJsonValueKind(value) {
  if (value === null) {
    return 'null';
  }
  if (Array.isArray(value)) {
    return 'array';
  }
  const type = typeof value;
  if (type === 'object') {
    return 'object';
  }
  return type; // 'string' | 'number' | 'boolean'
}

export function isPrimitiveOrNullKind(kind) {
  return kind === 'null' || kind === 'string' || kind === 'number' || kind === 'boolean';
}

/**
 * Formats a JSON value safely as plain display text (never HTML).
 */
export function formatValueForDisplay(value) {
  if (value === undefined) {
    return '—';
  }
  return JSON.stringify(value);
}

/**
 * Iterative structural JSON comparison engine.
 *
 * Rules:
 * - Object properties are compared independently of key ordering.
 * - Uses own-property checks and Set tracking so keys like "__proto__",
 *   "constructor", and "prototype" are handled safely without prototype pollution.
 * - Arrays are compared by index (MVP v0.1.0).
 * - Null property values vs missing properties are strictly distinguished.
 * - Value type changes (e.g. true vs "true", null vs {}) are reported as Changed.
 * - Unchanged count measures unchanged primitive/null leaf values without
 *   double-counting parent containers.
 * - Depth, visited-node, and reported-difference limits prevent UI freezes and
 *   explicitly mark incomplete results with warnings if triggered.
 */
export function compareParsedJson(leftRoot, rightRoot, options = {}) {
  const maxDepth = options.maxDepth ?? MAX_NESTING_DEPTH;
  const maxDiffs = options.maxDiffs ?? MAX_REPORTED_DIFFS;
  const maxVisitedNodes = options.maxVisitedNodes ?? MAX_VISITED_NODES;

  const differences = [];
  const summary = {
    added: 0,
    removed: 0,
    changed: 0,
    unchanged: 0,
    totalDifferences: 0,
  };

  let visitedNodes = 0;
  let hitDepthLimit = false;
  let hitDiffLimit = false;
  let hitNodeLimit = false;

  function recordDifference(path, changeType, beforeValue, afterValue) {
    summary[changeType] += 1;
    summary.totalDifferences += 1;

    if (differences.length < maxDiffs) {
      differences.push({
        id: differences.length + 1,
        path,
        changeType,
        before: beforeValue,
        after: afterValue,
        beforeText: formatValueForDisplay(beforeValue),
        afterText: formatValueForDisplay(afterValue),
        beforeKind: beforeValue === undefined ? 'missing' : getJsonValueKind(beforeValue),
        afterKind: afterValue === undefined ? 'missing' : getJsonValueKind(afterValue),
      });
    } else {
      hitDiffLimit = true;
    }
  }

  // LIFO stack for iterative pre-order traversal (children pushed in reverse order)
  const stack = [
    {
      op: 'COMPARE',
      path: ROOT_PATH,
      left: leftRoot,
      right: rightRoot,
      depth: 0,
    },
  ];

  while (stack.length > 0) {
    if (visitedNodes >= maxVisitedNodes) {
      hitNodeLimit = true;
      break;
    }

    const frame = stack.pop();
    visitedNodes += 1;

    if (frame.op === 'ADDED') {
      recordDifference(frame.path, CHANGE_TYPES.ADDED, undefined, frame.right);
      continue;
    }

    if (frame.op === 'REMOVED') {
      recordDifference(frame.path, CHANGE_TYPES.REMOVED, frame.left, undefined);
      continue;
    }

    const { path, left, right, depth } = frame;
    const leftKind = getJsonValueKind(left);
    const rightKind = getJsonValueKind(right);

    if (leftKind !== rightKind) {
      recordDifference(path, CHANGE_TYPES.CHANGED, left, right);
      continue;
    }

    if (isPrimitiveOrNullKind(leftKind)) {
      if (left === right) {
        summary.unchanged += 1;
      } else {
        recordDifference(path, CHANGE_TYPES.CHANGED, left, right);
      }
      continue;
    }

    if (depth >= maxDepth) {
      hitDepthLimit = true;
      continue;
    }

    if (leftKind === 'array') {
      const maxLen = Math.max(left.length, right.length);
      for (let i = maxLen - 1; i >= 0; i -= 1) {
        const childPath = appendIndexPath(path, i);
        if (i < left.length && i < right.length) {
          stack.push({
            op: 'COMPARE',
            path: childPath,
            left: left[i],
            right: right[i],
            depth: depth + 1,
          });
        } else if (i >= left.length) {
          stack.push({
            op: 'ADDED',
            path: childPath,
            right: right[i],
            depth: depth + 1,
          });
        } else {
          stack.push({
            op: 'REMOVED',
            path: childPath,
            left: left[i],
            depth: depth + 1,
          });
        }
      }
      continue;
    }

    if (leftKind === 'object') {
      const leftKeys = Object.keys(left);
      const rightKeys = Object.keys(right);
      const seenKeys = new Set(leftKeys);
      const orderedKeys = [...leftKeys];

      for (let i = 0; i < rightKeys.length; i += 1) {
        const key = rightKeys[i];
        if (!seenKeys.has(key)) {
          seenKeys.add(key);
          orderedKeys.push(key);
        }
      }

      for (let i = orderedKeys.length - 1; i >= 0; i -= 1) {
        const key = orderedKeys[i];
        const childPath = appendPropertyPath(path, key);
        const inLeft = hasOwn.call(left, key);
        const inRight = hasOwn.call(right, key);

        if (inLeft && inRight) {
          stack.push({
            op: 'COMPARE',
            path: childPath,
            left: left[key],
            right: right[key],
            depth: depth + 1,
          });
        } else if (inRight) {
          stack.push({
            op: 'ADDED',
            path: childPath,
            right: right[key],
            depth: depth + 1,
          });
        } else if (inLeft) {
          stack.push({
            op: 'REMOVED',
            path: childPath,
            left: left[key],
            depth: depth + 1,
          });
        }
      }
    }
  }

  const warnings = [];
  if (hitDepthLimit) {
    warnings.push(
      `Maximum nesting depth (${maxDepth} levels) reached. Deeper nested branches were skipped.`
    );
  }
  if (hitNodeLimit) {
    warnings.push(
      `Comparison complexity limit (${maxVisitedNodes.toLocaleString()} nodes) reached. Results are incomplete.`
    );
  }
  if (hitDiffLimit) {
    warnings.push(
      `Displayed differences capped at ${maxDiffs.toLocaleString()} items out of ${summary.totalDifferences.toLocaleString()} detected differences.`
    );
  }

  const isComplete = warnings.length === 0;

  return {
    ok: true,
    isComplete,
    isIdentical: isComplete && summary.totalDifferences === 0,
    arrayComparisonStrategy: 'index',
    rootKinds: {
      original: getJsonValueKind(leftRoot),
      modified: getJsonValueKind(rightRoot),
    },
    summary,
    differences,
    warnings,
    comparedAt: new Date().toISOString(),
  };
}

/**
 * Validates and compares two raw JSON strings end-to-end.
 */
export function compareJsonStrings(originalText, modifiedText, options = {}) {
  const maxBytes = options.maxBytes ?? MAX_INPUT_BYTES;
  const originalValidation = validateJsonInput(originalText, 'Original JSON', maxBytes);
  const modifiedValidation = validateJsonInput(modifiedText, 'Modified JSON', maxBytes);

  if (!originalValidation.valid || !modifiedValidation.valid) {
    return {
      ok: false,
      errors: {
        original: originalValidation.error,
        modified: modifiedValidation.error,
      },
      result: null,
    };
  }

  const result = compareParsedJson(originalValidation.value, modifiedValidation.value, options);
  return {
    ok: true,
    errors: {
      original: null,
      modified: null,
    },
    result,
  };
}
