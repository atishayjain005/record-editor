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

test('edit supports Escape, discarded drafts, validation and Enter save', async ({ page }) => {
  await page.route(endpoint, route => route.fulfill({ json: [{ name: 'Test record', city: 'Test city', age: 0, pinCode: 0 }] }));
  await page.goto('/');
  const edit = page.getByRole('button', { name: 'Edit', exact: true });
  await edit.click();
  await page.getByLabel('Name', { exact: true }).fill('Unsaved');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(edit).toBeFocused();
  await edit.click();
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Test record');
  await page.getByLabel('Name', { exact: true }).fill('   ');
  await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeDisabled();
  await page.getByLabel('Name', { exact: true }).fill('  Edited record  ');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByText('Edited record', { exact: true })).toBeVisible();
  await expect(edit).toBeFocused();
});
