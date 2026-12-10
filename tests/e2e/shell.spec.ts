import { test, expect } from '@playwright/test';

test('premium shell: sidebar width, top search, profile selector', async ({ page }) => {
  await page.goto('/');

  const aside = page.locator('aside');
  await expect(aside).toBeVisible();
  const box = await aside.boundingBox();
  expect(box?.width).toBeGreaterThanOrEqual(239);
  expect(box?.width).toBeLessThanOrEqual(241);

  await expect(page.getByLabel('Switch profile')).toBeVisible();

  await page.getByRole('button', { name: /Search channels and streams/ }).click();
  await expect(page.getByPlaceholder('Search channels, streams...')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByPlaceholder('Search channels, streams...')).toBeHidden();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});

test('premium shell mobile: sidebar hidden, quick nav visible', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  await expect(page.locator('aside')).toBeHidden();
  await expect(page.getByLabel('Quick navigation')).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});
