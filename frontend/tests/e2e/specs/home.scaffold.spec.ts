import { expect, test } from '@playwright/test';

/** Scaffold discovery test — replace with real WS10 E2E suites. */
test('home scaffold loads', async ({ page }) => {
  await page.goto('/en');
  await expect(page.getByRole('heading', { name: 'GarageLedger' })).toBeVisible();
});
