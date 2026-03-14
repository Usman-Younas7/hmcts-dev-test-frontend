import { readFileSync } from 'fs';

import { chromium } from 'playwright';

const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const testUrl = process.env.TEST_URL || 'http://localhost:3100';

type AxeResults = {
  violations: unknown[];
};

type AxeWindow = Window &
  typeof globalThis & {
    axe: {
      run: () => Promise<AxeResults>;
    };
  };

describe('Accessibility', () => {
  it('task list page has no accessibility violations', async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage();

    await page.goto(`${testUrl}/tasks`);
    await page.addScriptTag({ content: axeSource });
    const results = await page.evaluate(() => (window as unknown as AxeWindow).axe.run());

    expect(results.violations).toHaveLength(0);
    await browser.close();
  });

  it('create task page has no accessibility violations', async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage();

    await page.goto(`${testUrl}/tasks/create`);
    await page.addScriptTag({ content: axeSource });
    const results = await page.evaluate(() => (window as unknown as AxeWindow).axe.run());

    expect(results.violations).toHaveLength(0);
    await browser.close();
  });
});
