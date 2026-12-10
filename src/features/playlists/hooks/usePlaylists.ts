import { useState, useEffect, useCallback } from 'react';
import { parseM3U } from '../parser/m3uParser';
import { savePlaylist, loadPlaylists, deletePlaylist } from '../services/playlistStorage';
import type { PlaylistRecord } from '../types/playlist.types';

export function usePlaylists() {
  const [playlists, setPlaylists] = useState<PlaylistRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await loadPlaylists();
    setPlaylists(data);
    setLoading(false);
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { refresh(); }, [refresh]);

  const importText = useCallback(async (text: string, name: string, source: PlaylistRecord['source'], sourceUrl?: string) => {
    const parsed = parseM3U(text, name);
    const record: PlaylistRecord = {
      id: crypto.randomUUID(),
      name,
      source,
      sourceUrl,
      channels: parsed.channels,
      enabled: true,
      createdAt: Date.now(),
      lastRefreshed: Date.now(),
      diagnostics: parsed.diagnostics,
    };
    await savePlaylist(record);
    await refresh();
    return record;
  }, [refresh]);

  const importFile = useCallback(async (file: File) => {
    const text = await file.text();
    return importText(text, file.name.replace(/\.(m3u8?)$/i, ''), 'file');
  }, [importText]);

  const importUrl = useCallback(async (url: string, name?: string) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    return importText(text, name || url.split('/').pop() || 'Remote Playlist', 'url', url);
  }, [importText]);

  const remove = useCallback(async (id: string) => {
    await deletePlaylist(id);
    await refresh();
  }, [refresh]);

  const toggle = useCallback(async (id: string) => {
    const p = playlists.find((x) => x.id === id);
    if (!p) return;
    await savePlaylist({ ...p, enabled: !p.enabled });
    await refresh();
  }, [playlists, refresh]);

  const rename = useCallback(async (id: string, name: string) => {
    const p = playlists.find((x) => x.id === id);
    if (!p) return;
    await savePlaylist({ ...p, name });
    await refresh();
  }, [playlists, refresh]);

  return { playlists, loading, refresh, importText, importFile, importUrl, remove, toggle, rename };
}
