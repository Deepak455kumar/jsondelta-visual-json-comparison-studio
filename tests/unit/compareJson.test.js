import { describe, expect, it } from 'vitest';
import { getExampleById, DEFAULT_EXAMPLE_ID } from '../../src/constants/examples.js';
import { APP_NAME, APP_VERSION } from '../../src/constants/limits.js';
import { compareJsonStrings, compareParsedJson } from '../../src/engine/compareJson.js';
import {
  buildComparisonReport,
  EXPORT_SENSITIVE_WARNING,
  serializeComparisonReport,
} from '../../src/engine/reportExport.js';
import { validateJsonInput } from '../../src/engine/validateJson.js';

describe('JSONDelta Comparison Engine & Validation', () => {
  it('1. detects identical JSON documents with zero differences', () => {
    const left = '{"service":"api","port":8080,"secure":true,"tag":null}';
    const right = '{"service":"api","port":8080,"secure":true,"tag":null}';

    const outcome = compareJsonStrings(left, right);
    expect(outcome.ok).toBe(true);
    expect(outcome.result.isIdentical).toBe(true);
    expect(outcome.result.summary).toEqual({
      added: 0,
      removed: 0,
      changed: 0,
      unchanged: 4,
      totalDifferences: 0,
    });
    expect(outcome.result.differences).toHaveLength(0);
  });

  it('2. detects added object properties', () => {
    const outcome = compareJsonStrings('{"a":1}', '{"a":1,"b":"new"}');
    expect(outcome.ok).toBe(true);
    expect(outcome.result.summary.added).toBe(1);
    expect(outcome.result.summary.unchanged).toBe(1);
    expect(outcome.result.differences[0]).toMatchObject({
      path: '$.b',
      changeType: 'added',
      before: undefined,
      after: 'new',
    });
  });

  it('3. detects removed object properties', () => {
    const outcome = compareJsonStrings('{"a":1,"legacy":true}', '{"a":1}');
    expect(outcome.ok).toBe(true);
    expect(outcome.result.summary.removed).toBe(1);
    expect(outcome.result.summary.unchanged).toBe(1);
    expect(outcome.result.differences[0]).toMatchObject({
      path: '$.legacy',
      changeType: 'removed',
      before: true,
      after: undefined,
    });
  });

  it('4. detects changed string values', () => {
    const outcome = compareJsonStrings('{"version":"1.2.0"}', '{"version":"1.3.0"}');
    expect(outcome.ok).toBe(true);
    expect(outcome.result.summary.changed).toBe(1);
    expect(outcome.result.differences[0]).toMatchObject({
      path: '$.version',
      changeType: 'changed',
      before: '1.2.0',
      after: '1.3.0',
    });
  });

  it('5. detects changed numeric values', () => {
    const outcome = compareJsonStrings('{"price":49.99}', '{"price":59.99}');
    expect(outcome.ok).toBe(true);
    expect(outcome.result.summary.changed).toBe(1);
    expect(outcome.result.differences[0]).toMatchObject({
      path: '$.price',
      changeType: 'changed',
      before: 49.99,
      after: 59.99,
    });
  });

  it('6. detects changed boolean values as Changed, never Removed', () => {
    const outcome = compareJsonStrings('{"autoSave":true}', '{"autoSave":false}');
    expect(outcome.ok).toBe(true);
    expect(outcome.result.summary.changed).toBe(1);
    expect(outcome.result.summary.removed).toBe(0);
    expect(outcome.result.differences[0]).toMatchObject({
      path: '$.autoSave',
      changeType: 'changed',
      before: true,
      after: false,
    });
  });

  it('7. distinguishes null values from missing properties', () => {
    const removedNull = compareJsonStrings('{"name":null}', '{}');
    expect(removedNull.result.summary).toMatchObject({
      added: 0,
      removed: 1,
      changed: 0,
      unchanged: 0,
    });
    expect(removedNull.result.differences[0]).toMatchObject({
      path: '$.name',
      changeType: 'removed',
      before: null,
      after: undefined,
    });

    const addedNull = compareJsonStrings('{}', '{"name":null}');
    expect(addedNull.result.summary).toMatchObject({
      added: 1,
      removed: 0,
      changed: 0,
      unchanged: 0,
    });
    expect(addedNull.result.differences[0]).toMatchObject({
      path: '$.name',
      changeType: 'added',
      before: undefined,
      after: null,
    });

    const unchangedNull = compareJsonStrings('{"name":null}', '{"name":null}');
    expect(unchangedNull.result.isIdentical).toBe(true);
    expect(unchangedNull.result.summary.unchanged).toBe(1);
  });

  it('8. detects deeply nested object modifications', () => {
    const left = JSON.stringify({ org: { team: { config: { retries: 2, mode: 'fast' } } } });
    const right = JSON.stringify({ org: { team: { config: { retries: 5, mode: 'fast' } } } });

    const outcome = compareJsonStrings(left, right);
    expect(outcome.result.summary).toEqual({
      added: 0,
      removed: 0,
      changed: 1,
      unchanged: 1,
      totalDifferences: 1,
    });
    expect(outcome.result.differences[0].path).toBe('$.org.team.config.retries');
  });

  it('9. detects trailing array element additions by index', () => {
    const outcome = compareJsonStrings(
      '{"features":["Tasks","Projects"]}',
      '{"features":["Tasks","Projects","Analytics"]}'
    );
    expect(outcome.result.summary).toMatchObject({
      added: 1,
      removed: 0,
      changed: 0,
      unchanged: 2,
    });
    expect(outcome.result.differences[0]).toMatchObject({
      path: '$.features[2]',
      changeType: 'added',
      after: 'Analytics',
    });
  });

  it('10. detects trailing array element removals by index', () => {
    const outcome = compareJsonStrings(
      '{"features":["Tasks","Projects","Reports"]}',
      '{"features":["Tasks","Projects"]}'
    );
    expect(outcome.result.summary).toMatchObject({
      added: 0,
      removed: 1,
      changed: 0,
      unchanged: 2,
    });
    expect(outcome.result.differences[0]).toMatchObject({
      path: '$.features[2]',
      changeType: 'removed',
      before: 'Reports',
    });
  });

  it('11. detects in-place array element modifications by index', () => {
    const outcome = compareJsonStrings(
      '{"features":["Tasks","Projects","Reports"]}',
      '{"features":["Tasks","AI Assistant","Reports"]}'
    );
    expect(outcome.result.summary).toMatchObject({
      added: 0,
      removed: 0,
      changed: 1,
      unchanged: 2,
    });
    expect(outcome.result.differences[0]).toMatchObject({
      path: '$.features[1]',
      changeType: 'changed',
      before: 'Projects',
      after: 'AI Assistant',
    });
  });

  it('12. treats objects as structurally equal regardless of key ordering', () => {
    const left = '{"a":1,"b":2,"nested":{"x":true,"y":false}}';
    const right = '{"nested":{"y":false,"x":true},"b":2,"a":1}';

    const outcome = compareJsonStrings(left, right);
    expect(outcome.result.isIdentical).toBe(true);
    expect(outcome.result.summary.totalDifferences).toBe(0);
    expect(outcome.result.summary.unchanged).toBe(4);
  });

  it('13. ignores whitespace and pretty-print formatting differences', () => {
    const compact = '{"user":{"id":10,"roles":["editor","reader"]}}';
    const formatted = `{
      "user": {
        "id": 10,
        "roles": [
          "editor",
          "reader"
        ]
      }
    }`;

    const outcome = compareJsonStrings(compact, formatted);
    expect(outcome.result.isIdentical).toBe(true);
    expect(outcome.result.summary.totalDifferences).toBe(0);
    expect(outcome.result.summary.unchanged).toBe(3);
  });

  it('14. detects data-type changes across primitives, null, arrays, and objects', () => {
    const boolVsString = compareJsonStrings('{"active":true}', '{"active":"true"}');
    expect(boolVsString.result.differences[0]).toMatchObject({
      path: '$.active',
      changeType: 'changed',
      before: true,
      after: 'true',
    });

    const arrayVsObject = compareJsonStrings('{"items":[1,2]}', '{"items":{"0":1,"1":2}}');
    expect(arrayVsObject.result.summary.changed).toBe(1);
    expect(arrayVsObject.result.differences[0].path).toBe('$.items');
  });

  it('15. supports root arrays and root primitive JSON documents', () => {
    const rootArrays = compareJsonStrings('[10, 20, 30]', '[10, 25, 30, 40]');
    expect(rootArrays.result.summary).toEqual({
      added: 1,
      removed: 0,
      changed: 1,
      unchanged: 2,
      totalDifferences: 2,
    });
    expect(rootArrays.result.differences.map((d) => d.path)).toEqual(['$[1]', '$[3]']);

    const rootPrimitivesChanged = compareJsonStrings('"alpha"', '"beta"');
    expect(rootPrimitivesChanged.result.summary.changed).toBe(1);
    expect(rootPrimitivesChanged.result.differences[0].path).toBe('$');

    const rootPrimitivesEqual = compareJsonStrings('42', '42');
    expect(rootPrimitivesEqual.result.isIdentical).toBe(true);
    expect(rootPrimitivesEqual.result.summary.unchanged).toBe(1);
  });

  it('16. rejects invalid JSON syntax including trailing commas and unexpected tokens', () => {
    const trailingComma = validateJsonInput('{\n  "a": 1,\n}', 'Original JSON');
    expect(trailingComma.valid).toBe(false);
    expect(trailingComma.error.code).toBe('INVALID_JSON');
    expect(trailingComma.error.hint).toMatch(/trailing commas/i);

    const brokenOutcome = compareJsonStrings('{"ok":true}', '{"bad": }');
    expect(brokenOutcome.ok).toBe(false);
    expect(brokenOutcome.errors.original).toBeNull();
    expect(brokenOutcome.errors.modified.code).toBe('INVALID_JSON');
  });

  it('17. rejects empty and whitespace-only inputs cleanly', () => {
    const emptyCheck = validateJsonInput('   \n\t  ', 'Modified JSON');
    expect(emptyCheck.valid).toBe(false);
    expect(emptyCheck.error.code).toBe('EMPTY_INPUT');

    const outcome = compareJsonStrings('', '{"a":1}');
    expect(outcome.ok).toBe(false);
    expect(outcome.errors.original.code).toBe('EMPTY_INPUT');
  });

  it('18. escapes special keys unambiguously and prevents prototype pollution on __proto__', () => {
    const left =
      '{"first name":"Ada","a.b":1,"quote\\"key":true,"":0,"__proto__":{"polluted":false},"constructor":"safe"}';
    const right =
      '{"first name":"Grace","a.b":2,"quote\\"key":false,"":9,"__proto__":{"polluted":true},"constructor":"updated"}';

    const outcome = compareJsonStrings(left, right);
    expect(outcome.ok).toBe(true);
    expect({}.polluted).toBeUndefined();

    const paths = outcome.result.differences.map((d) => d.path);
    expect(paths).toEqual([
      '$["first name"]',
      '$["a.b"]',
      '$["quote\\"key"]',
      '$[""]',
      '$.__proto__.polluted',
      '$.constructor',
    ]);
  });

  it('19. computes exact summary counts for the Section 9 TaskFlow Pro sample', () => {
    const sample = getExampleById(DEFAULT_EXAMPLE_ID);
    const outcome = compareJsonStrings(sample.original, sample.modified);

    expect(outcome.ok).toBe(true);
    expect(outcome.result.summary).toEqual({
      added: 1,
      removed: 0,
      changed: 5,
      unchanged: 6,
      totalDifferences: 6,
    });

    const summaryByPath = outcome.result.differences.map((d) => ({
      path: d.path,
      changeType: d.changeType,
    }));

    expect(summaryByPath).toEqual([
      { path: '$.product.version', changeType: 'changed' },
      { path: '$.product.price', changeType: 'changed' },
      { path: '$.product.features[1]', changeType: 'changed' },
      { path: '$.product.features[3]', changeType: 'added' },
      { path: '$.product.settings.theme', changeType: 'changed' },
      { path: '$.product.settings.autoSave', changeType: 'changed' },
    ]);
  });

  it('20. avoids double-counting unchanged parent objects or removed subtrees', () => {
    const left = {
      wrapper: {
        nestedA: { leaf1: 'same', leaf2: 'same' },
        removedSubtree: { x: 1, y: 2, z: 3 },
      },
    };
    const right = {
      wrapper: {
        nestedA: { leaf1: 'same', leaf2: 'same' },
      },
    };

    const result = compareParsedJson(left, right);
    // Only leaf1 and leaf2 count as unchanged leaves (not wrapper or nestedA)
    expect(result.summary.unchanged).toBe(2);
    // removedSubtree counts once at $.wrapper.removedSubtree
    expect(result.summary.removed).toBe(1);
    expect(result.summary.totalDifferences).toBe(1);
  });

  it('21. exports a complete structured report without leaking full input documents', () => {
    const sample = getExampleById(DEFAULT_EXAMPLE_ID);
    const { result } = compareJsonStrings(sample.original, sample.modified);
    const fixedTimestamp = '2026-12-15T10:00:00.000Z';

    const report = buildComparisonReport(result, { timestamp: fixedTimestamp });
    expect(report.tool).toBe(APP_NAME);
    expect(report.version).toBe(APP_VERSION);
    expect(report.comparedAt).toBe(fixedTimestamp);
    expect(report.arrayComparisonStrategy).toBe('index');
    expect(report.privacyNotice).toBe(EXPORT_SENSITIVE_WARNING);
    expect(report.summary).toEqual({
      added: 1,
      removed: 0,
      changed: 5,
      unchangedLeafValues: 6,
      totalDifferences: 6,
    });
    expect(report.differences).toHaveLength(6);
    expect(report.original).toBeUndefined();
    expect(report.modified).toBeUndefined();

    const serialized = serializeComparisonReport(result, { timestamp: fixedTimestamp });
    // Unchanged secret/leaf values like PROD-1001 must not appear in exported report
    expect(serialized).not.toContain('PROD-1001');
  });

  it('22. enforces input byte size and nesting depth limits with explicit warnings', () => {
    const oversized = validateJsonInput(`{"blob":"${'x'.repeat(600 * 1024)}"}`, 'Original JSON');
    expect(oversized.valid).toBe(false);
    expect(oversized.error.code).toBe('INPUT_TOO_LARGE');

    let deepLeft = { value: 1 };
    let deepRight = { value: 2 };
    for (let i = 0; i < 10; i += 1) {
      deepLeft = { child: deepLeft };
      deepRight = { child: deepRight };
    }

    const boundedResult = compareParsedJson(deepLeft, deepRight, { maxDepth: 4 });
    expect(boundedResult.isComplete).toBe(false);
    expect(boundedResult.warnings[0]).toMatch(/Maximum nesting depth \(4 levels\) reached/);
  });
});
