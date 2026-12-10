import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { View, Channel, Playlist, NetworkStream } from '../types';

interface AppState {
  view: View;
  setView: (v: View) => void;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  channels: Channel[];
  setChannels: (c: Channel[]) => void;
  playlists: Playlist[];
  addPlaylist: (p: Playlist) => void;
  removePlaylist: (id: string) => void;
  togglePlaylist: (id: string) => void;
  renamePlaylist: (id: string, name: string) => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  recent: string[];
  addRecent: (id: string) => void;
  currentChannel: Channel | null;
  setCurrent: (c: Channel | null) => void;
  networkStreams: NetworkStream[];
  addNetworkStream: (s: NetworkStream) => void;
  removeNetworkStream: (id: string) => void;
  volume: number;
  setVolume: (v: number) => void;
  settings: { playbackSpeed: number; aspectRatio: string; defaultQuality: string };
  setSettings: (s: { playbackSpeed: number; aspectRatio: string; defaultQuality: string }) => void;
  muted: boolean;
  setMuted: (m: boolean) => void;
  search: string;
  setSearch: (s: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      view: 'home',
      setView: (view) => set({ view }),
      sidebarCollapsed: false,
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      channels: [],
      setChannels: (channels) => set({ channels }),
      playlists: [],
      addPlaylist: (p) => set((s) => ({ playlists: [...s.playlists, p] })),
      removePlaylist: (id) => set((s) => ({ playlists: s.playlists.filter((x) => x.id !== id), channels: s.channels.filter((c) => c.playlistId !== id) })),
      togglePlaylist: (id) => set((s) => ({ playlists: s.playlists.map((p) => p.id === id ? { ...p, enabled: !p.enabled } : p) })),
      renamePlaylist: (id, name) => set((s) => ({ playlists: s.playlists.map((p) => p.id === id ? { ...p, name } : p) })),
      favorites: [],
      toggleFavorite: (id) => set((s) => ({ favorites: s.favorites.includes(id) ? s.favorites.filter((x) => x !== id) : [...s.favorites, id] })),
      recent: [],
      addRecent: (id) => set((s) => ({ recent: [id, ...s.recent.filter((x) => x !== id)].slice(0, 50) })),
      currentChannel: null,
      setCurrent: (currentChannel) => set({ currentChannel }),
      networkStreams: [],
      addNetworkStream: (s) => set((st) => ({ networkStreams: [...st.networkStreams, s] })),
      removeNetworkStream: (id) => set((st) => ({ networkStreams: st.networkStreams.filter((x) => x.id !== id) })),
      volume: 1,
      setVolume: (volume) => set({ volume }),
      settings: { playbackSpeed: 1, aspectRatio: 'auto', defaultQuality: 'auto' },
      setSettings: (settings) => set({ settings }),
      muted: false,
      setMuted: (muted) => set({ muted }),
      search: '',
      setSearch: (search) => set({ search }),
    }),
    { name: 'streamx-store' }
  )
);
