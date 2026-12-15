import fs from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.describe('JSONDelta Visual JSON Comparison Studio — E2E', () => {
  test('starts up with accurate default comparison counts and zero JSON localStorage leakage', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(page.locator('h1')).toContainText('JSONDelta');
    await expect(page.getByTestId('count-added')).toHaveText('1');
    await expect(page.getByTestId('count-removed')).toHaveText('0');
    await expect(page.getByTestId('count-changed')).toHaveText('5');
    await expect(page.getByTestId('count-unchanged')).toHaveText('6');
    await expect(page.getByTestId('diff-table-row')).toHaveCount(6);

    const storageKeys = await page.evaluate(() => Object.keys(window.localStorage));
    expect(storageKeys.every((k) => k === 'jsondelta-theme')).toBe(true);
  });

  test('switches between Light Mode and Dark Mode and persists theme across reloads', async ({
    page,
  }) => {
    await page.goto('/');

    const html = page.locator('html');
    const initialTheme = await html.getAttribute('data-theme');
    const toggleBtn = page.getByTestId('theme-toggle-btn');

    await toggleBtn.click();
    const toggledTheme = initialTheme === 'dark' ? 'light' : 'dark';
    await expect(html).toHaveAttribute('data-theme', toggledTheme);

    // Reload to verify theme persistence
    await page.reload();
    await expect(html).toHaveAttribute('data-theme', toggledTheme);

    // Switch back and confirm both themes apply distinct canvas colors
    const bgBefore = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    await page.getByTestId('theme-toggle-btn').click();
    await expect(page.locator('body')).not.toHaveCSS('background-color', bgBefore);
  });

  test('clears editors, reloads synthetic example, and compares edited JSON & invalid JSON', async ({
    page,
  }) => {
    await page.goto('/');

    await page.getByTestId('original-clear-btn').click();
    await expect(page.getByTestId('original-editor-textarea')).toHaveValue('');
    await expect(page.getByTestId('awaiting-comparison-state')).toBeVisible();

    // Load Example restores TaskFlow Pro and compares immediately
    await page.getByTestId('load-example-btn').click();
    await expect(page.getByTestId('count-changed')).toHaveText('5');
    await expect(page.getByTestId('diff-table-row')).toHaveCount(6);

    // Custom JSON comparison
    await page
      .getByTestId('original-editor-textarea')
      .fill('{"service":"auth","retries":3,"deprecated":null}');
    await page
      .getByTestId('modified-editor-textarea')
      .fill('{"retries":5,"service":"auth","timeout":1000}');
    await page.getByTestId('compare-cta-btn').click();

    await expect(page.getByTestId('count-added')).toHaveText('1');
    await expect(page.getByTestId('count-removed')).toHaveText('1');
    await expect(page.getByTestId('count-changed')).toHaveText('1');
    await expect(page.getByTestId('count-unchanged')).toHaveText('1');

    // Invalid JSON error handling
    await page.getByTestId('modified-editor-textarea').fill('{"broken": true,}');
    await page.getByTestId('compare-cta-btn').click();
    await expect(page.getByTestId('modified-error-alert')).toBeVisible();
  });

  test('filters by change type and searches JSON paths without mutating underlying summary', async ({
    page,
  }) => {
    await page.goto('/');

    const filterSelect = page.getByTestId('filter-type-select');
    await filterSelect.selectOption('added');
    await expect(page.getByTestId('diff-table-row')).toHaveCount(1);
    await expect(page.getByTestId('diff-row-path').first()).toHaveText('$.product.features[3]');

    await filterSelect.selectOption('removed');
    await expect(page.getByTestId('no-filter-matches-state')).toBeVisible();

    await page.getByTestId('reset-filters-btn').click();
    await expect(page.getByTestId('diff-table-row')).toHaveCount(6);

    // Search path
    await page.getByTestId('search-path-input').fill('settings');
    await expect(page.getByTestId('diff-table-row')).toHaveCount(2);

    // Summary counts remain untouched
    await expect(page.getByTestId('count-added')).toHaveText('1');
    await expect(page.getByTestId('count-changed')).toHaveText('5');
    await expect(page.getByTestId('count-unchanged')).toHaveText('6');
  });

  test('uploads local .json files with filename badge and rejects invalid extensions', async ({
    page,
  }) => {
    await page.goto('/');

    const originalUpload = page.getByTestId('original-file-input');
    const modifiedUpload = page.getByTestId('modified-file-input');

    await originalUpload.setInputFiles({
      name: 'base-config.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({ region: 'ap-south-1', workers: 2 }), 'utf8'),
    });
    await expect(page.getByTestId('original-filename-badge')).toHaveText('base-config.json');

    await modifiedUpload.setInputFiles({
      name: 'next-config.json',
      mimeType: 'application/json',
      buffer: Buffer.from(
        JSON.stringify({ region: 'ap-south-1', workers: 4, canary: true }),
        'utf8'
      ),
    });
    await expect(page.getByTestId('modified-filename-badge')).toHaveText('next-config.json');

    await expect(page.getByTestId('count-added')).toHaveText('1');
    await expect(page.getByTestId('count-changed')).toHaveText('1');
    await expect(page.getByTestId('count-unchanged')).toHaveText('1');

    // Reject non-.json extension
    await originalUpload.setInputFiles({
      name: 'notes.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('{"a":1}', 'utf8'),
    });
    await expect(page.getByTestId('original-error-alert')).toContainText('Only .json files');
  });

  test('exports a valid local JSON comparison report with privacy warning', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByTestId('export-sensitive-warning')).toContainText(
      'Exported difference values may contain confidential'
    );

    const downloadPromise = page.waitForEvent('download');
    await page.getByTestId('export-report-btn').click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toMatch(/^jsondelta-report-.*\.json$/);
    const filePath = await download.path();
    const rawReport = await fs.readFile(filePath, 'utf8');
    const parsedReport = JSON.parse(rawReport);

    expect(parsedReport.tool).toBe('JSONDelta');
    expect(parsedReport.version).toBe('0.1.0');
    expect(parsedReport.arrayComparisonStrategy).toBe('index');
    expect(parsedReport.summary).toEqual({
      added: 1,
      removed: 0,
      changed: 5,
      unchangedLeafValues: 6,
      totalDifferences: 6,
    });
    expect(parsedReport.differences).toHaveLength(6);
  });

  test('maintains responsive layout without page horizontal overflow across desktop, tablet, and phone viewports', async ({
    page,
  }) => {
    const viewports = [
      { width: 1920, height: 1080 },
      { width: 1366, height: 768 },
      { width: 1024, height: 768 },
      { width: 768, height: 1024 },
      { width: 390, height: 844 },
    ];

    await page.goto('/');

    for (const vp of viewports) {
      await page.setViewportSize(vp);

      const hasHorizontalOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(hasHorizontalOverflow).toBe(false);
      await expect(page.getByTestId('compare-cta-btn')).toBeVisible();
      await expect(page.getByTestId('diff-table')).toBeVisible();
    }

    // Verify stacked editors on mobile (390x844)
    const origBox = await page.getByTestId('original-editor-textarea').boundingBox();
    const modBox = await page.getByTestId('modified-editor-textarea').boundingBox();
    expect(modBox.y).toBeGreaterThan(origBox.y + origBox.height);
  });
});
