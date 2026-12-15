const SIMPLE_IDENTIFIER_REGEX = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

export const ROOT_PATH = '$';

/**
 * Formats an object property access segment onto a parent JSONPath unambiguously.
 * Standard identifier keys use dot notation ($.product.version).
 * Keys containing spaces, punctuation, quotes, control characters, leading digits,
 * or empty strings use JSON-escaped bracket notation ($["x-trace.mode"]).
 */
export function appendPropertyPath(parentPath, key) {
  const stringKey = String(key);
  if (SIMPLE_IDENTIFIER_REGEX.test(stringKey)) {
    return `${parentPath}.${stringKey}`;
  }
  return `${parentPath}[${JSON.stringify(stringKey)}]`;
}

/**
 * Formats an array index access segment onto a parent JSONPath.
 */
export function appendIndexPath(parentPath, index) {
  return `${parentPath}[${index}]`;
}
