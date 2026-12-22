const { test, expect } = require('@playwright/test');

test('the page opens', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Leave days' })).toBeVisible();
});
