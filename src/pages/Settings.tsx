import { useState, useRef } from 'react';
import { exportBackup, parseBackup, applyBackup, type BackupData } from '../features/backup/backupService';
import { useAppStore } from '../store/useAppStore';
import { useProfiles } from '../features/profiles/hooks/useProfiles';
import { setPin, clearPin, hasPin } from '../features/parental/services/pinService';

export default function Settings() {
  const setView = useAppStore((s) => s.setView);
  const { profiles, currentId, create, switchProfile, remove } = useProfiles();
  const [newName, setNewName] = useState('');
  const [preview, setPreview] = useState<BackupData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'merge' | 'replace'>('merge');
  const fileRef = useRef<HTMLInputElement>(null);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setPreview(parseBackup(text));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid backup');
      setPreview(null);
    }
  };

  const apply = () => {
    if (!preview) return;
    applyBackup(preview, mode);
    setPreview(null);
    alert('Restore complete');
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Settings</h1>
      <div className="space-y-2">
        <button onClick={exportBackup} className="px-4 py-2 bg-[#1c1c22] border border-[#27272e] rounded text-sm hover:border-[#e50914]">Export Backup</button>
        <button onClick={() => setView('home')} className="px-4 py-2 bg-[#1c1c22] border border-[#27272e] rounded text-sm hover:border-[#e50914]">Reset Startup Page</button>
      </div>

      <div className="bg-[#16161a] border border-[#27272e] rounded p-4 space-y-2">
        <h2 className="font-semibold">Profiles</h2>
        <div className="flex gap-2">
          <select value={currentId} onChange={(e) => switchProfile(e.target.value)} className="bg-[#0a0a0b] border border-[#27272e] rounded px-2 py-1 text-sm">
            {profiles.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="New profile name" className="bg-[#0a0a0b] border border-[#27272e] rounded px-2 py-1 text-sm" />
          <button onClick={() => { if (newName.trim()) { create(newName.trim(), '👤'); setNewName(''); } }} className="px-3 py-1 bg-[#e50914] rounded text-sm">Add</button>
        </div>
        <div className="flex flex-wrap gap-2">
          {profiles.filter((p) => p.id !== 'default').map((p) => (
            <button key={p.id} onClick={() => { if (confirm('Delete profile?')) remove(p.id); }} className="px-2 py-1 bg-[#1c1c22] border border-[#27272e] rounded text-xs hover:text-red-400">{p.name} ✕</button>
          ))}
        </div>
      </div>

      <div className="bg-[#16161a] border border-[#27272e] rounded p-4 space-y-2">
        <h2 className="font-semibold">Parental PIN</h2>
        <p className="text-xs text-[#8a8a96]">{hasPin() ? 'PIN configured' : 'No PIN set'}</p>
        <button onClick={async () => { const pin = prompt('Enter 4-digit PIN'); if (pin && /^\d{4}$/.test(pin)) { await setPin(pin); alert('PIN set'); } }} className="px-3 py-1 bg-[#1c1c22] border border-[#27272e] rounded text-sm">Set PIN</button>
        {hasPin() && <button onClick={() => { clearPin(); alert('PIN cleared'); }} className="px-3 py-1 bg-[#1c1c22] border border-[#27272e] rounded text-sm">Clear PIN</button>}
      </div>

      <div className="bg-[#16161a] border border-[#27272e] rounded p-4 space-y-2">
        <h2 className="font-semibold">Import Backup</h2>
        <input ref={fileRef} type="file" accept="application/json" onChange={onFile} className="text-sm" />
        {error && <p className="text-red-400 text-sm">{error}</p>}
        {preview && (
          <div className="text-sm space-y-1">
            <p>Version: {preview.version}</p>
            <p>Channels: {preview.channels?.length ?? 0}, Playlists: {preview.playlists?.length ?? 0}, Streams: {preview.networkStreams?.length ?? 0}, Favorites: {preview.favorites?.length ?? 0}</p>
            <div className="flex gap-2">
              <select value={mode} onChange={(e) => setMode(e.target.value as 'merge' | 'replace')} className="bg-[#0a0a0b] border border-[#27272e] rounded px-2 py-1">
                <option value="merge">Merge</option>
                <option value="replace">Replace</option>
              </select>
              <button onClick={apply} className="px-3 py-1 bg-[#e50914] rounded text-sm">Apply</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
