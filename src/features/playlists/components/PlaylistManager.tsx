import { useState, useRef } from 'react';
import { usePlaylists } from '../hooks/usePlaylists';
import { useAppStore } from '../../../store/useAppStore';
import { Upload, Link, Trash2, RefreshCw, ToggleLeft, ToggleRight, Edit2, Check } from 'lucide-react';

export default function PlaylistManager() {
  const { playlists, loading, importFile, importUrl, remove, toggle, rename, refresh } = usePlaylists();
  const setChannels = useAppStore((s) => s.setChannels);
  const [url, setUrl] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const syncChannels = () => {
    const all = playlists.filter((p) => p.enabled).flatMap((p) => p.channels.map((c) => ({ ...c, playlistId: p.id })));
    setChannels(all);
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true); setError(null);
    try { await importFile(file); syncChannels(); } catch (err) { setError(String(err)); }
    setBusy(false);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleUrl = async () => {
    if (!url.trim()) return;
    setBusy(true); setError(null);
    try { await importUrl(url.trim(), name.trim() || undefined); setUrl(''); setName(''); syncChannels(); }
    catch (err) { setError(String(err)); }
    setBusy(false);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Playlists</h1>

      <div className="bg-[#16161a] border border-[#27272e] rounded-lg p-4 space-y-3">
        <div className="flex items-center gap-3">
          <input ref={fileRef} type="file" accept=".m3u,.m3u8" className="hidden" onChange={handleFile} />
          <button onClick={() => fileRef.current?.click()} disabled={busy}
            className="px-4 py-2 bg-[#1c1c22] border border-[#27272e] rounded flex items-center gap-2 hover:border-[#e50914]">
            <Upload size={16}/> Import File
          </button>
          <button onClick={refresh} className="px-3 py-2 bg-[#1c1c22] border border-[#27272e] rounded hover:border-[#e50914]">
            <RefreshCw size={16}/>
          </button>
        </div>
        <div className="flex gap-2">
          <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Playlist URL (https://...)"
            className="flex-1 bg-[#0a0a0b] border border-[#27272e] rounded px-3 py-2 text-sm" />
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name (optional)"
            className="w-48 bg-[#0a0a0b] border border-[#27272e] rounded px-3 py-2 text-sm" />
          <button onClick={handleUrl} disabled={busy}
            className="px-4 py-2 bg-[#e50914] rounded flex items-center gap-2 text-sm">
            <Link size={16}/> Import URL
          </button>
        </div>
        {error && <p className="text-sm text-red-400">{error}</p>}
      </div>

      {loading && <p className="text-[#8a8a96]">Loading...</p>}

      <div className="grid md:grid-cols-2 gap-3">
        {playlists.map((p) => (
          <div key={p.id} className="bg-[#16161a] border border-[#27272e] rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              {editing === p.id ? (
                <div className="flex gap-2 flex-1">
                  <input value={editName} onChange={(e) => setEditName(e.target.value)}
                    className="flex-1 bg-[#0a0a0b] border border-[#27272e] rounded px-2 py-1 text-sm" />
                  <button onClick={async () => { await rename(p.id, editName); setEditing(null); syncChannels(); }}
                    className="text-green-400"><Check size={16}/></button>
                </div>
              ) : (
                <h3 className="font-semibold truncate">{p.name}</h3>
              )}
              <div className="flex gap-1 ml-2">
                <button onClick={() => { setEditing(p.id); setEditName(p.name); }} className="text-[#8a8a96] hover:text-white"><Edit2 size={14}/></button>
                <button onClick={() => { toggle(p.id); syncChannels(); }} className="text-[#8a8a96] hover:text-white">
                  {p.enabled ? <ToggleRight size={18} className="text-green-400"/> : <ToggleLeft size={18}/>}
                </button>
                <button onClick={() => { remove(p.id); syncChannels(); }} className="text-[#8a8a96] hover:text-red-400"><Trash2 size={14}/></button>
              </div>
            </div>
            <div className="text-xs text-[#8a8a96] space-y-1">
              <div>Source: {p.source}{p.sourceUrl ? ` (${p.sourceUrl})` : ''}</div>
              <div>Channels: {p.channels.length}</div>
              <div>Last refresh: {new Date(p.lastRefreshed).toLocaleString()}</div>
              {p.diagnostics && (
                <div>Valid: {p.diagnostics.valid} / Invalid: {p.diagnostics.invalid} / Duplicates: {p.diagnostics.duplicates}</div>
              )}
            </div>
          </div>
        ))}
        {playlists.length === 0 && !loading && <p className="text-[#8a8a96]">No playlists imported.</p>}
      </div>
    </div>
  );
}
