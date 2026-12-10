import { test, expect } from '@playwright/test';

test('startup and navigation', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('StreamX')).toBeVisible();
  await page.getByRole('button', { name: 'Guide' }).click();
  await expect(page.getByRole('heading', { name: 'TV Guide' })).toBeVisible();
});
