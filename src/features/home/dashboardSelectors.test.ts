import { describe, expect, it } from 'vitest';
import type { Channel } from '../../types';
import type { PlaylistRecord } from '../playlists/types/playlist.types';
import {
  resolveChannels,
  selectContinueWatching,
  selectFavoriteChannels,
  selectFeaturedChannel,
  selectPlaylistCards,
  selectRecentlyAdded,
  selectRecentlyWatched,
  type DashboardState,
} from './dashboardSelectors';

function channel(id: string, overrides: Partial<Channel> = {}): Channel {
  return {
    id,
    name: `Channel ${id}`,
    url: `https://example.com/${id}.m3u8`,
    group: 'News',
    ...overrides,
  };
}

function state(overrides: Partial<DashboardState> = {}): DashboardState {
  return {
    channels: [channel('1'), channel('2'), channel('3')],
    favorites: [],
    recent: [],
    currentChannel: null,
    ...overrides,
  };
}

function record(id: string, createdAt: number, channelIds: string[], enabled = true): PlaylistRecord {
  return {
    id,
    name: `Playlist ${id}`,
    source: 'manual',
    enabled,
    createdAt,
    lastRefreshed: createdAt,
    channels: channelIds.map((channelId) => ({
      id: channelId,
      name: `Record ${channelId}`,
      url: `https://streams.example.com/${channelId}.m3u8`,
      logo: `https://example.com/${channelId}.png`,
      group: 'Imported',
      tvgId: channelId.toUpperCase(),
      valid: true,
    })),
  };
}

describe('resolveChannels', () => {
  it('preserves ID order, drops missing channels, and dedupes repeated IDs', () => {
    const channels = [channel('1'), channel('2'), channel('3')];
    expect(resolveChannels(channels, ['3', 'missing', '1', '3']).map((item) => item.id)).toEqual(['3', '1']);
  });
});

describe('selectFeaturedChannel', () => {
  it('prefers the current channel', () => {
    const current = channel('current');
    const featured = selectFeaturedChannel({
      channels: [channel('1')],
      recent: ['1'],
      currentChannel: current,
    });
    expect(featured).toBe(current);
  });

  it('falls back to the newest resolvable recent channel', () => {
    const featured = selectFeaturedChannel({
      channels: [channel('1'), channel('2')],
      recent: ['missing', '2', '1'],
      currentChannel: null,
    });
    expect(featured?.id).toBe('2');
  });

  it('prefers the first channel with a logo before using the first channel', () => {
    const featured = selectFeaturedChannel({
      channels: [channel('1'), channel('2', { logo: 'https://example.com/2.png' })],
      recent: [],
      currentChannel: null,
    });
    expect(featured?.id).toBe('2');
  });

  it('falls back to the first channel and then null', () => {
    expect(selectFeaturedChannel({ channels: [channel('1')], recent: [], currentChannel: null })?.id).toBe('1');
    expect(selectFeaturedChannel({ channels: [], recent: [], currentChannel: null })).toBeNull();
  });
});

describe('selectContinueWatching', () => {
  it('pins the current channel first and dedupes recent IDs', () => {
    const current = channel('current');
    const result = selectContinueWatching(state({
      channels: [channel('1'), channel('2'), current],
      recent: ['2', '1', '2', 'current'],
      currentChannel: current,
    }));
    expect(result.map((item) => item.id)).toEqual(['current', '2', '1']);
  });

  it('caps the result at 10 channels', () => {
    const channels = Array.from({ length: 12 }, (_, index) => channel(String(index + 1)));
    const result = selectContinueWatching(state({
      channels,
      recent: channels.map((item) => item.id),
    }));
    expect(result).toHaveLength(10);
    expect(result.map((item) => item.id)).toEqual(channels.slice(0, 10).map((item) => item.id));
  });
});

describe('selectRecentlyWatched', () => {
  it('resolves recent channels newest-first and caps at 20', () => {
    const channels = Array.from({ length: 25 }, (_, index) => channel(String(index + 1)));
    const result = selectRecentlyWatched(state({
      channels,
      recent: [...channels.map((item) => item.id), 'missing', channels[0].id],
    }));
    expect(result).toHaveLength(20);
    expect(result[0].id).toBe('1');
    expect(result.at(-1)?.id).toBe('20');
  });
});

describe('selectFavoriteChannels', () => {
  it('drops stale favorite IDs while preserving order', () => {
    const result = selectFavoriteChannels(state({ favorites: ['3', 'missing', '1'] }));
    expect(result.map((item) => item.id)).toEqual(['3', '1']);
  });
});

describe('selectRecentlyAdded', () => {
  it('uses the newest enabled record and returns its last 16 channels reversed', () => {
    const newestEnabled = record('newest-enabled', 300, Array.from({ length: 18 }, (_, i) => `n${i + 1}`));
    const result = selectRecentlyAdded([
      record('old', 100, ['old-1']),
      record('disabled-newest', 400, ['disabled-1'], false),
      newestEnabled,
    ]);

    expect(result).toHaveLength(16);
    expect(result[0].id).toBe('n18');
    expect(result.at(-1)?.id).toBe('n3');
    expect(result[0]).toMatchObject({ playlistId: 'newest-enabled', group: 'Imported', tvgId: 'N18' });
  });

  it('returns an empty array when there are no enabled records', () => {
    expect(selectRecentlyAdded([])).toEqual([]);
    expect(selectRecentlyAdded([record('disabled', 100, ['1'], false)])).toEqual([]);
  });
});

describe('selectPlaylistCards', () => {
  it('maps playlist summaries sorted by createdAt descending', () => {
    const result = selectPlaylistCards([
      record('old', 100, ['1']),
      record('new', 300, ['1', '2'], false),
      record('middle', 200, []),
    ]);

    expect(result).toEqual([
      { id: 'new', name: 'Playlist new', channelCount: 2, enabled: false, lastRefreshed: 300 },
      { id: 'middle', name: 'Playlist middle', channelCount: 0, enabled: true, lastRefreshed: 200 },
      { id: 'old', name: 'Playlist old', channelCount: 1, enabled: true, lastRefreshed: 100 },
    ]);
  });
});
