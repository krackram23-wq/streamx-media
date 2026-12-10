import { test, expect, type Page } from '@playwright/test';

interface SeedChannel {
  id: string;
  name: string;
  url: string;
  group: string;
}

const CHANNELS: SeedChannel[] = [
  { id: 'ch1', name: 'Alpha News', url: 'http://127.0.0.1:9/ch1.m3u8', group: 'News' },
  { id: 'ch2', name: 'Beta Sports', url: 'http://127.0.0.1:9/ch2.m3u8', group: 'Sports' },
  { id: 'ch3', name: 'Gamma Movies', url: 'http://127.0.0.1:9/ch3.m3u8', group: 'Movies' },
  { id: 'ch4', name: 'Delta Music', url: 'http://127.0.0.1:9/ch4.m3u8', group: 'Music' },
  { id: 'ch5', name: 'Echo Docs', url: 'http://127.0.0.1:9/ch5.m3u8', group: 'Docs' },
  { id: 'ch6', name: 'Foxtrot Live', url: 'http://127.0.0.1:9/ch6.m3u8', group: 'Live' },
  { id: 'ch7', name: 'Golf TV', url: 'http://127.0.0.1:9/ch7.m3u8', group: 'Sports' },
  { id: 'ch8', name: 'Hotel News', url: 'http://127.0.0.1:9/ch8.m3u8', group: 'News' },
];

const RECENT = ['ch2', 'ch1', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8'];
const FEATURED_NAME = 'Beta Sports';

/**
 * Seed Zustand-persisted store (localStorage `streamx-store`) and the
 * IndexedDB playlist records (`streamx-db` / `playlists`), then reload so
 * the app rehydrates from storage exactly like a returning user.
 */
async function seedDashboard(page: Page): Promise<void> {
  await page.goto('/');
  await page.evaluate(
    async ({ channels, recent }) => {
      const state = {
        view: 'home',
        sidebarCollapsed: false,
        channels,
        playlists: [],
        favorites: ['ch3'],
        recent,
        currentChannel: null,
        networkStreams: [],
        volume: 1,
        settings: { playbackSpeed: 1, aspectRatio: 'auto', defaultQuality: 'auto' },
        muted: false,
        search: '',
      };
      localStorage.setItem('streamx-store', JSON.stringify({ state, version: 0 }));

      const record = {
        id: 'pl-seed-1',
        name: 'News Source',
        source: 'manual',
        enabled: true,
        createdAt: 1700000000000,
        lastRefreshed: 1700000000000,
        channels: [
          { id: 'nc1', name: 'Newcomer One', url: 'http://127.0.0.1:9/nc1.m3u8', group: 'News', valid: true },
          { id: 'nc2', name: 'Newcomer Two', url: 'http://127.0.0.1:9/nc2.m3u8', group: 'News', valid: true },
        ],
      };

      await new Promise<void>((resolve, reject) => {
        const open = indexedDB.open('streamx-db', 1);
        open.onupgradeneeded = () => {
          const db = open.result;
          if (!db.objectStoreNames.contains('playlists')) {
            db.createObjectStore('playlists', { keyPath: 'id' });
          }
        };
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const tx = db.transaction('playlists', 'readwrite');
          tx.objectStore('playlists').put(record);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        };
      });
    },
    { channels: CHANNELS, recent: RECENT },
  );
  await page.reload();
}

async function storedState(page: Page): Promise<{ favorites: string[]; currentChannel: { id: string } | null }> {
  return page.evaluate(() => {
    const raw = localStorage.getItem('streamx-store');
    if (!raw) return { favorites: [], currentChannel: null };
    const parsed = JSON.parse(raw) as { state: { favorites: string[]; currentChannel: { id: string } | null } };
    return { favorites: parsed.state.favorites, currentChannel: parsed.state.currentChannel };
  });
}

test('empty dashboard: Start watching CTA navigates to Playlists', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Start watching' })).toBeVisible();
  await page.getByRole('button', { name: 'Import a playlist' }).click();
  await expect(page.getByRole('heading', { name: 'Playlists' })).toBeVisible();
});

test('seeded dashboard: hero and all sections render, no horizontal overflow', async ({ page }) => {
  await seedDashboard(page);

  // Featured = most recent channel (recent[0]).
  await expect(page.getByRole('heading', { level: 1, name: FEATURED_NAME })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Watch now' })).toBeVisible();

  for (const title of ['Continue Watching', 'Favorite Channels', 'Recently Added', 'My Playlists', 'Recently Watched']) {
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
  }

  const continueWatching = page.locator('section[aria-label="Continue Watching"]');
  await expect(continueWatching.getByRole('button', { name: 'Play Beta Sports' })).toBeVisible();

  const favorites = page.locator('section[aria-label="Favorite Channels"]');
  await expect(favorites.getByRole('button', { name: 'Play Gamma Movies' })).toBeVisible();

  const recentlyAdded = page.locator('section[aria-label="Recently Added"]');
  await expect(recentlyAdded.getByRole('button', { name: 'Play Newcomer One' })).toBeVisible();
  await expect(recentlyAdded.getByRole('button', { name: 'Play Newcomer Two' })).toBeVisible();

  const myPlaylists = page.locator('section[aria-label="My Playlists"]');
  await expect(myPlaylists.getByText('News Source')).toBeVisible();
  await expect(myPlaylists.getByText('2 channels')).toBeVisible();

  // Carousel scroll buttons actually move the track.
  const track = continueWatching.locator('div[aria-label="Continue Watching"]');
  await page.getByRole('button', { name: 'Scroll Continue Watching right' }).click();
  await expect
    .poll(async () => track.evaluate((el) => el.scrollLeft))
    .toBeGreaterThan(0);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});

test('favorite toggle on hero card persists across reload', async ({ page }) => {
  await seedDashboard(page);

  const hero = page
    .locator('section')
    .filter({ has: page.getByRole('heading', { level: 1, name: FEATURED_NAME }) });
  const favoriteButton = hero.getByRole('button', { name: `Add ${FEATURED_NAME} to favorites` });
  await expect(favoriteButton).toBeVisible();
  await favoriteButton.click();

  await expect
    .poll(async () => (await storedState(page)).favorites)
    .toContain('ch2');

  await page.reload();

  const heroAfterReload = page
    .locator('section')
    .filter({ has: page.getByRole('heading', { level: 1, name: FEATURED_NAME }) });
  const favoritedButton = heroAfterReload.getByRole('button', {
    name: `Remove ${FEATURED_NAME} from favorites`,
  });
  await expect(favoritedButton).toBeVisible();
  await expect(favoritedButton).toHaveAttribute('aria-pressed', 'true');
});

test('playing a card sets current channel and playlist card navigates to Playlists', async ({ page }) => {
  await seedDashboard(page);

  const continueWatching = page.locator('section[aria-label="Continue Watching"]');
  await continueWatching.getByRole('button', { name: 'Play Alpha News' }).click();

  await expect
    .poll(async () => (await storedState(page)).currentChannel?.id)
    .toBe('ch1');
  await expect(continueWatching.getByText('Playing', { exact: true })).toBeVisible();

  await page.locator('section[aria-label="My Playlists"]').getByRole('button', { name: /News Source/ }).click();
  await expect(page.getByRole('heading', { name: 'Playlists' })).toBeVisible();
});
