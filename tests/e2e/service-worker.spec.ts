import { test, expect } from '@playwright/test';

/**
 * Regression test for the blank-screen production incident.
 *
 * The old service worker (streamx-shell-v2..v5) served the cached '/'
 * document cache-first. After a redeploy, that stale HTML referenced
 * hashed JS assets deleted from the server, so React never mounted.
 *
 * This test reproduces the poisoned-cache state directly: it overwrites
 * the cached shell with HTML pointing at a non-existent bundle, reloads,
 * and requires the app to render from the network instead.
 */
test('service worker: stale cached shell cannot blank the app', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.goto('/');
  await expect(page.getByText('StreamX')).toBeVisible();

  // Wait until the service worker is active and has populated its cache.
  await page.waitForFunction(async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration?.active) return false;
    const keys = await caches.keys();
    if (keys.length === 0) return false;
    return Boolean(await caches.match('/'));
  });
  await expect(page.getByText('StreamX')).toBeVisible();

  // Simulate a pre-deploy cached shell referencing a deleted bundle.
  await page.evaluate(async () => {
    const keys = await caches.keys();
    const cacheName = keys.find((key) => key.startsWith('streamx-shell-')) ?? keys[0];
    const cache = await caches.open(cacheName);
    const staleShell = [
      '<!doctype html><html><head><title>stale</title>',
      '<script type="module" src="/assets/index-DOESNOTEXIST.js"></script>',
      '</head><body><div id="root"></div></body></html>',
    ].join('');
    await cache.put(
      '/',
      new Response(staleShell, { headers: { 'Content-Type': 'text/html' } }),
    );
  });

  await page.reload();

  // Network-first documents must ignore the poisoned cache entry.
  await expect(page.getByText('StreamX')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Guide' })).toBeVisible();
  expect(pageErrors).toEqual([]);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});
