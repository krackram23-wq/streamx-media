import type { Channel } from '../../types';
import type { PlaylistRecord } from '../playlists/types/playlist.types';

export interface DashboardState {
  channels: Channel[];
  favorites: string[];
  recent: string[];
  currentChannel: Channel | null;
}

export interface PlaylistCardData {
  id: string;
  name: string;
  channelCount: number;
  enabled: boolean;
  lastRefreshed: number;
}

export function resolveChannels(channels: Channel[], ids: string[]): Channel[] {
  const byId = new Map(channels.map((channel) => [channel.id, channel]));
  const seen = new Set<string>();
  const resolved: Channel[] = [];

  for (const id of ids) {
    if (seen.has(id)) continue;
    seen.add(id);
    const channel = byId.get(id);
    if (channel) resolved.push(channel);
  }

  return resolved;
}

export function selectFeaturedChannel(state: Pick<DashboardState, 'currentChannel' | 'recent' | 'channels'>): Channel | null {
  if (state.currentChannel) return state.currentChannel;

  const recentChannel = resolveChannels(state.channels, state.recent)[0];
  if (recentChannel) return recentChannel;

  return state.channels.find((channel) => channel.logo) ?? state.channels[0] ?? null;
}

export function selectContinueWatching(state: DashboardState): Channel[] {
  const resolved = resolveChannels(state.channels, state.recent);
  if (!state.currentChannel) return resolved.slice(0, 10);

  return [
    state.currentChannel,
    ...resolved.filter((channel) => channel.id !== state.currentChannel?.id),
  ].slice(0, 10);
}

export function selectRecentlyWatched(state: DashboardState): Channel[] {
  return resolveChannels(state.channels, state.recent).slice(0, 20);
}

export function selectFavoriteChannels(state: DashboardState): Channel[] {
  return resolveChannels(state.channels, state.favorites);
}

export function selectRecentlyAdded(records: PlaylistRecord[]): Channel[] {
  const newest = records
    .filter((record) => record.enabled)
    .sort((a, b) => b.createdAt - a.createdAt)[0];

  if (!newest) return [];

  return newest.channels
    .slice(-16)
    .reverse()
    .map((channel) => ({
      id: channel.id,
      name: channel.name,
      url: channel.url,
      logo: channel.logo,
      group: channel.group,
      tvgId: channel.tvgId,
      playlistId: newest.id,
    }));
}

export function selectPlaylistCards(records: PlaylistRecord[]): PlaylistCardData[] {
  return [...records]
    .sort((a, b) => b.createdAt - a.createdAt)
    .map((record) => ({
      id: record.id,
      name: record.name,
      channelCount: record.channels.length,
      enabled: record.enabled,
      lastRefreshed: record.lastRefreshed,
    }));
}
