import { test, expect } from '@playwright/test';
const endpoint = '**/catalog/static/data.json';
test('failed requests recover through Retry', async ({ page }) => {
  await page.route(endpoint, route => route.fulfill({ status: 503, body: 'Unavailable' }));
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText('Could not load');
  await page.route(endpoint, route => route.fulfill({ json: [] }));
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(page.getByRole('status')).toHaveText('No records to display.');
});
for (const json of [{}, [null], [{ name: {} }]]) {
  test(`rejects malformed data ${JSON.stringify(json)}`, async ({ page }) => {
    await page.route(endpoint, route => route.fulfill({ json }));
    await page.goto('/');
    await expect(page.getByRole('alert')).toBeVisible();
  });
}
