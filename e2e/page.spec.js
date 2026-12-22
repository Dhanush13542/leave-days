const { test, expect } = require('@playwright/test');

test('shows the leave days for the chosen dates', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Leave days' })).toBeVisible();
  await page.getByLabel('First day').fill('2026-12-10');
  await page.getByLabel('Last day').fill('2026-12-13');
  await expect(page.getByText('2 leave days', { exact: true })).toBeVisible();
  await expect(page.getByText('4 days off in all')).toBeVisible();
  await expect(page.getByLabel('Saturday 12 December: weekend')).toBeVisible();
});

test('explains wrong dates, and recovers', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('First day').fill('2026-12-13');
  await page.getByLabel('Last day').fill('2026-12-10');
  await expect(page.getByRole('alert')).toHaveText('The last day is before the first day.');
  await page.getByLabel('Last day').fill('2026-12-14');
  await expect(page.getByText('1 leave day', { exact: true })).toBeVisible();
  await expect(page.getByRole('alert')).toBeHidden();
});

test('names the holidays that take no leave day', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('First day').fill('2026-12-24');
  await page.getByLabel('Last day').fill('2026-12-28');
  await expect(page.getByText('2 leave days', { exact: true })).toBeVisible();
  await expect(page.getByText('5 days off in all. Holiday: Christmas Day, 25 December')).toBeVisible();
});
