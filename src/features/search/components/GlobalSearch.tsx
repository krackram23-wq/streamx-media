import { useEffect, useState, useMemo } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { Search, X } from 'lucide-react';

export default function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const { channels, networkStreams } = useAppStore();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen(true); }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handler);
    const openHandler = () => setOpen(true);
    window.addEventListener('streamx:open-search', openHandler);
    return () => {
      window.removeEventListener('keydown', handler);
      window.removeEventListener('streamx:open-search', openHandler);
    };
  }, []);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    const out: { type: string; label: string; id: string }[] = [];
    channels.filter((c: any) => c.name.toLowerCase().includes(term) || (c.group || '').toLowerCase().includes(term))
      .slice(0, 20).forEach((c: any) => out.push({ type: 'Channel', label: c.name, id: c.id }));
    networkStreams.filter((s: any) => s.name.toLowerCase().includes(term))
      .forEach((s: any) => out.push({ type: 'Stream', label: s.name, id: s.id }));
    return out;
  }, [q, channels, networkStreams]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-start justify-center pt-20" onClick={() => setOpen(false)}>
      <div className="w-full max-w-xl bg-[#16161a] border border-[#27272e] rounded-lg p-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 mb-3">
          <Search size={18} className="text-[#8a8a96]"/>
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search channels, streams..."
            className="flex-1 bg-transparent outline-none text-sm" />
          <button onClick={() => setOpen(false)}><X size={16}/></button>
        </div>
        <div className="max-h-80 overflow-y-auto space-y-1">
          {results.map((r) => (
            <div key={r.id} className="p-2 hover:bg-[#1c1c22] rounded text-sm flex justify-between">
              <span>{r.label}</span><span className="text-xs text-[#8a8a96]">{r.type}</span>
            </div>
          ))}
          {q && results.length === 0 && <p className="text-[#8a8a96] text-sm">No results.</p>}
        </div>
      </div>
    </div>
  );
}
