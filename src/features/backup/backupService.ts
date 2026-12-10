import { useAppStore } from '../../store/useAppStore';

export function exportBackup() {
  const s = useAppStore.getState();
  const data = {
    version: 1,
    settings: s.settings,
    favorites: s.favorites,
    volume: s.volume,
    muted: s.muted,
    channels: s.channels,
    playlists: s.playlists,
    networkStreams: s.networkStreams,
    recent: s.recent,
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'streamx-backup.json'; a.click();
  URL.revokeObjectURL(url);
}

export interface BackupData { version: number; settings?: any; favorites?: string[]; volume?: number; muted?: boolean; channels?: any[]; playlists?: any[]; networkStreams?: any[]; recent?: string[]; }

export function parseBackup(text: string): BackupData {
  const data = JSON.parse(text);
  if (!data || typeof data !== 'object') throw new Error('Invalid backup');
  if (data.version !== 1) throw new Error('Unsupported backup version');
  return data as BackupData;
}

export function applyBackup(data: BackupData, mode: 'merge' | 'replace') {
  const s = useAppStore.getState();
  if (mode === 'replace') {
    useAppStore.setState({
      settings: data.settings ?? s.settings,
      favorites: data.favorites ?? [],
      volume: data.volume ?? s.volume,
      muted: data.muted ?? s.muted,
      channels: data.channels ?? [],
      playlists: data.playlists ?? [],
      networkStreams: data.networkStreams ?? [],
      recent: data.recent ?? [],
    });
  } else {
    useAppStore.setState({
      settings: data.settings ?? s.settings,
      favorites: Array.from(new Set([...s.favorites, ...(data.favorites || [])])),
      channels: [...s.channels, ...(data.channels || []).filter((c: any) => !s.channels.some((x) => x.id === c.id))],
      playlists: [...s.playlists, ...(data.playlists || []).filter((p: any) => !s.playlists.some((x) => x.id === p.id))],
      networkStreams: [...s.networkStreams, ...(data.networkStreams || []).filter((n: any) => !s.networkStreams.some((x) => x.id === n.id))],
      recent: Array.from(new Set([...(data.recent || []), ...s.recent])),
    });
  }
}
