import { MAX_INPUT_BYTES } from '../constants/limits.js';

/**
 * Measures UTF-8 byte size of a string safely in browser and Node environments.
 */
export function getUtf8ByteLength(text) {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(text).byteLength;
  }
  return Buffer.byteLength(text, 'utf8');
}

/**
 * Computes 1-based line and column for a verified 0-based character index.
 */
export function offsetToLineColumn(source, position) {
  if (
    typeof source !== 'string' ||
    !Number.isInteger(position) ||
    position < 0 ||
    position > source.length
  ) {
    return { line: null, column: null };
  }

  let line = 1;
  let column = 1;

  for (let i = 0; i < position; i += 1) {
    const ch = source[i];
    if (ch === '\r') {
      if (source[i + 1] === '\n') {
        continue;
      }
      line += 1;
      column = 1;
    } else if (ch === '\n') {
      line += 1;
      column = 1;
    } else {
      column += 1;
    }
  }

  return { line, column };
}

/**
 * Extracts reliable line and column info from native JSON.parse SyntaxError messages.
 * Never fabricates line or column positions when the runtime does not supply one.
 */
export function extractErrorLocation(rawMessage, source) {
  if (typeof rawMessage !== 'string') {
    return { line: null, column: null };
  }

  const lineColMatch =
    rawMessage.match(/\(line\s+(\d+)\s+column\s+(\d+)\)/i) ||
    rawMessage.match(/at\s+line\s+(\d+)\s+column\s+(\d+)/i);

  if (lineColMatch) {
    const line = Number.parseInt(lineColMatch[1], 10);
    const column = Number.parseInt(lineColMatch[2], 10);
    if (Number.isInteger(line) && line >= 1 && Number.isInteger(column) && column >= 1) {
      return { line, column };
    }
  }

  const posMatch = rawMessage.match(/at\s+position\s+(\d+)/i);
  if (posMatch) {
    const pos = Number.parseInt(posMatch[1], 10);
    return offsetToLineColumn(source, pos);
  }

  return { line: null, column: null };
}

function buildHelpfulParseHint(source, rawMessage) {
  if (/,\s*[}\]]/.test(source)) {
    return 'Trailing commas before "}" or "]" are not valid in strict JSON.';
  }
  if (/unexpected end of json input/i.test(rawMessage) || /end of data/i.test(rawMessage)) {
    return 'The JSON document appears incomplete (check for unclosed braces, brackets, or quotes).';
  }
  if (/'[^']*'\s*:/.test(source)) {
    return 'Property names and string values in JSON must use double quotes (").';
  }
  return null;
}

/**
 * Validates raw JSON text before comparison.
 * Returns { valid: true, value, byteLength } or { valid: false, error }.
 */
export function validateJsonInput(rawText, label = 'JSON input', maxBytes = MAX_INPUT_BYTES) {
  if (typeof rawText !== 'string' || rawText.trim().length === 0) {
    return {
      valid: false,
      error: {
        code: 'EMPTY_INPUT',
        label,
        message: `${label} is empty. Paste, type, or upload a valid JSON document.`,
        hint: null,
        line: null,
        column: null,
      },
    };
  }

  const byteLength = getUtf8ByteLength(rawText);
  if (byteLength > maxBytes) {
    const maxKiB = Math.round(maxBytes / 1024);
    const actualKiB = (byteLength / 1024).toFixed(1);
    return {
      valid: false,
      error: {
        code: 'INPUT_TOO_LARGE',
        label,
        message: `${label} is ${actualKiB} KiB, which exceeds the ${maxKiB} KiB limit.`,
        hint: 'Reduce the file size to keep browser comparison fast and responsive.',
        line: null,
        column: null,
      },
    };
  }

  try {
    const parsed = JSON.parse(rawText);
    return {
      valid: true,
      value: parsed,
      byteLength,
      error: null,
    };
  } catch (err) {
    const rawMessage = err instanceof Error ? err.message : 'Invalid JSON syntax.';
    const { line, column } = extractErrorLocation(rawMessage, rawText);
    const hint = buildHelpfulParseHint(rawText, rawMessage);

    const cleanEngineMessage = rawMessage
      .replace(/\s*\(line\s+\d+\s+column\s+\d+\)/i, '')
      .replace(/\s*in JSON at position\s+\d+/i, '')
      .trim();

    const locationPrefix =
      line !== null && column !== null ? `Line ${line}, Column ${column}: ` : '';

    return {
      valid: false,
      error: {
        code: 'INVALID_JSON',
        label,
        message: `${locationPrefix}${cleanEngineMessage || 'Invalid JSON syntax.'}`,
        hint,
        line,
        column,
      },
    };
  }
}
