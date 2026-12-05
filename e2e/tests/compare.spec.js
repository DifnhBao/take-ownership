import { test, expect } from '@playwright/test';

test('compare devices and preserve selection through filters', async ({ page, request }) => {
  const reset = await request.post('http://localhost:8000/api/admin/seed');
  expect(reset.ok()).toBeTruthy();
  await page.goto('/');
  await expect(page.getByTestId('product-card')).toHaveCount(10);
  await page.getByRole('button', { name: 'Compare MacBook Air M1', exact: true }).click();
  await page.getByRole('button', { name: 'Compare Lenovo ThinkPad T14', exact: true }).click();
  const table = page.getByTestId('compare-table');
  await expect(table).toContainText('MacBook Air M1');
  await expect(table).toContainText('92%');
  await expect(table).toContainText('85%');
  await page.getByLabel('Search by name').fill('iphone');
  await expect(page.getByTestId('product-card')).toHaveCount(1);
  await expect(table).toContainText('Lenovo ThinkPad T14');
  await page.getByRole('button', { name: 'Compare iPhone 13 Pro', exact: true }).click();
  await expect(table).toContainText('iPhone 13 Pro');
  await page.getByRole('button', { name: 'Reset filters' }).click();
  await expect(page.getByTestId('product-card')).toHaveCount(10);
  await expect(page.getByRole('button', { name: 'Compare Google Pixel 6', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: 'Remove MacBook Air M1 from comparison' }).click();
  await expect(table).not.toContainText('MacBook Air M1');
  await page.getByRole('button', { name: 'Clear comparison' }).click();
  await expect(table).toHaveCount(0);
});
