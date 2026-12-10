export type View = 'home' | 'live' | 'channels' | 'categories' | 'favorites' | 'recent' | 'playlists' | 'network' | 'guide' | 'settings';

export interface Channel {
  id: string;
  name: string;
  url: string;
  logo?: string;
  group?: string;
  tvgId?: string;
  playlistId?: string;
}

export interface Playlist {
  id: string;
  name: string;
  url?: string;
  channels: Channel[];
  enabled: boolean;
  lastRefreshed?: number;
}

export interface NetworkStream {
  id: string;
  name: string;
  url: string;
  category?: string;
  favorite?: boolean;
  lastPlayed?: number;
}
