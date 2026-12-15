/**
 * Pure lexical JSON tokenizer for editor syntax highlighting.
 * Produces plain token objects ({ type, value }) rendered safely via React text spans
 * without dangerouslySetInnerHTML or HTML string concatenation.
 */

const NUMBER_TOKEN_REGEX = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/;

export function tokenizeJsonLine(line) {
  if (!line) {
    return [];
  }

  const tokens = [];
  let idx = 0;
  const len = line.length;

  while (idx < len) {
    const ch = line[idx];

    // Whitespace
    if (ch === ' ' || ch === '\t' || ch === '\r') {
      let end = idx + 1;
      while (end < len && (line[end] === ' ' || line[end] === '\t' || line[end] === '\r')) {
        end += 1;
      }
      tokens.push({ type: 'whitespace', value: line.slice(idx, end) });
      idx = end;
      continue;
    }

    // Double-quoted JSON string (property key if followed by optional whitespace + ':')
    if (ch === '"') {
      let end = idx + 1;
      let escaped = false;
      while (end < len) {
        const cur = line[end];
        if (escaped) {
          escaped = false;
          end += 1;
          continue;
        }
        if (cur === '\\') {
          escaped = true;
          end += 1;
          continue;
        }
        if (cur === '"') {
          end += 1;
          break;
        }
        end += 1;
      }

      const strValue = line.slice(idx, end);
      let lookahead = end;
      while (lookahead < len && (line[lookahead] === ' ' || line[lookahead] === '\t')) {
        lookahead += 1;
      }
      const isKey = lookahead < len && line[lookahead] === ':';
      tokens.push({ type: isKey ? 'key' : 'string', value: strValue });
      idx = end;
      continue;
    }

    // Structural punctuation
    if (ch === '{' || ch === '}' || ch === '[' || ch === ']' || ch === ':' || ch === ',') {
      tokens.push({ type: 'punctuation', value: ch });
      idx += 1;
      continue;
    }

    // Numbers
    if (ch === '-' || (ch >= '0' && ch <= '9')) {
      const rest = line.slice(idx);
      const match = rest.match(NUMBER_TOKEN_REGEX);
      if (match) {
        tokens.push({ type: 'number', value: match[0] });
        idx += match[0].length;
        continue;
      }
    }

    // Booleans and null
    if (line.startsWith('true', idx) && !/[A-Za-z0-9_$]/.test(line[idx + 4] || '')) {
      tokens.push({ type: 'boolean', value: 'true' });
      idx += 4;
      continue;
    }
    if (line.startsWith('false', idx) && !/[A-Za-z0-9_$]/.test(line[idx + 5] || '')) {
      tokens.push({ type: 'boolean', value: 'false' });
      idx += 5;
      continue;
    }
    if (line.startsWith('null', idx) && !/[A-Za-z0-9_$]/.test(line[idx + 4] || '')) {
      tokens.push({ type: 'null', value: 'null' });
      idx += 4;
      continue;
    }

    // Fallback for invalid/unrecognized characters
    let end = idx + 1;
    while (
      end < len &&
      line[end] !== ' ' &&
      line[end] !== '\t' &&
      line[end] !== '"' &&
      line[end] !== '{' &&
      line[end] !== '}' &&
      line[end] !== '[' &&
      line[end] !== ']' &&
      line[end] !== ':' &&
      line[end] !== ','
    ) {
      end += 1;
    }
    tokens.push({ type: 'invalid', value: line.slice(idx, end) });
    idx = end;
  }

  return tokens;
}
