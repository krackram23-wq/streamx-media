import { useEffect, useState } from 'react';
import { loadProgrammes, loadSources, saveSource, deleteSource, saveEpg } from '../features/epg/services/epgStorage';
import { parseXmltv } from '../features/epg/services/xmltvParser';
import { loadMappings } from '../features/epg/services/mappingStorage';
import { useAppStore } from '../store/useAppStore';
import type { EpgProgramme, EpgSource } from '../features/epg/types';

const DAY = 86400000;

export default function Guide() {
  const [programmes, setProgrammes] = useState<EpgProgramme[]>([]);
  const [sources, setSources] = useState<EpgSource[]>([]);
  const [mappings, setMappings] = useState<Record<string,string>>({});
  const [url, setUrl] = useState('');
  // eslint-disable-next-line react-hooks/purity
  const [date, setDate] = useState(new Date());
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<EpgProgramme | null>(null);
  const [now, setNow] = useState(0);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(t); }, []);
  const channels = useAppStore((s) => s.channels);
  const setCurrent = useAppStore((s) => s.setCurrent);
  const setView = useAppStore((s) => s.setView);

  const refresh = async () => {
    setProgrammes(await loadProgrammes());
    setSources(await loadSources());
    setMappings(await loadMappings());
  };
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { refresh(); }, []);

  const importUrl = async () => {
    if (!url.trim()) return;
    try {
      const res = await fetch(url);
      const text = await res.text();
      const parsed = parseXmltv(text);
      await saveEpg(parsed.channels, parsed.programmes);
      await saveSource({ id: crypto.randomUUID(), url, enabled: true, lastUpdate: Date.now() });
      setUrl('');
      await refresh();
    } catch (e) {
      alert('Import failed: ' + (e as Error).message);
    }
  };

  // eslint-disable-next-line react-hooks/purity
  // eslint-disable-next-line react-hooks/purity
  const dayStart = new Date(date); dayStart.setHours(0,0,0,0);
  const dayStartMs = dayStart.getTime();
  const dayEnd = dayStartMs + DAY;

  const epgByChannel = new Map<string, EpgProgramme[]>();
  for (const p of programmes) {
    if (p.start < dayStartMs || p.start >= dayEnd) continue;
    const arr = epgByChannel.get(p.channelId) || [];
    arr.push(p);
    epgByChannel.set(p.channelId, arr);
  }

  const filteredChannels = channels.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  const openChannel = (channelId: string) => {
    const ch = channels.find((c) => c.id === channelId);
    if (!ch) return;
    setCurrent(ch);
    setView('live');
  };


  return (
    <div className="space-y-4 h-full flex flex-col">
      <div className="flex flex-wrap gap-2 items-center">
        <h1 className="text-2xl font-bold">TV Guide</h1>
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="XMLTV URL" className="flex-1 min-w-[200px] bg-[#16161a] border border-[#27272e] rounded px-3 py-2 text-sm" />
        <button onClick={importUrl} className="px-4 py-2 bg-[#e50914] rounded text-sm">Import</button>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search channels" className="bg-[#16161a] border border-[#27272e] rounded px-3 py-2 text-sm" />
        <button onClick={() => setDate(new Date(date.getTime() - DAY))} className="px-3 py-2 bg-[#16161a] border border-[#27272e] rounded text-sm">Prev</button>
        <button onClick={() => setDate(new Date())} className="px-3 py-2 bg-[#16161a] border border-[#27272e] rounded text-sm">Today</button>
        <button onClick={() => setDate(new Date(date.getTime() + DAY))} className="px-3 py-2 bg-[#16161a] border border-[#27272e] rounded text-sm">Next</button>
      </div>

      <div className="flex-1 overflow-auto border border-[#27272e] rounded bg-[#0f0f12]">
        <div className="relative min-w-[800px]">
          {filteredChannels.map((ch) => {
            const epgId = mappings[ch.id];
            const progs = epgId ? (epgByChannel.get(epgId) || []) : [];
            return (
              <div key={ch.id} className="flex border-b border-[#27272e]">
                <div className="w-40 shrink-0 p-2 flex items-center gap-2 bg-[#16161a] sticky left-0 z-10">
                  {ch.logo && <img src={ch.logo} alt="" className="w-6 h-6 rounded" />}
                  <span className="text-xs truncate">{ch.name}</span>
                </div>
                <div className="relative flex-1 h-12">
                  {progs.map((p) => {
                    const left = ((p.start - dayStart.getTime()) / DAY) * 100;
                    const width = ((p.end - p.start) / DAY) * 100;
                    const isCurrent = p.start <= now && p.end > now;
                    return (
                      <button key={p.id} onClick={() => {
                        setSelected(p);
                        if (isCurrent) openChannel(ch.id);
                      }}
                        className={`absolute top-1 bottom-1 rounded px-2 text-left text-[10px] overflow-hidden ${isCurrent ? 'bg-[#e50914]/30 border border-[#e50914]' : 'bg-[#27272e] border border-[#3a3a45]'}`}
                        style={{ left: left + '%', width: Math.max(width, 1) + '%' }}>
                        <div className="truncate font-medium">{p.title}</div>
                      </button>
                    );
                  })}
                  {progs.length === 0 && <div className="absolute inset-0 flex items-center px-2 text-[10px] text-[#8a8a96]">No EPG</div>}
                </div>
              </div>
            );
          })}
          {now >= dayStart.getTime() && now < dayEnd && (
            <div className="absolute top-0 bottom-0 w-px bg-[#e50914] z-20 pointer-events-none" style={{ left: 'calc(160px + ' + ((now - dayStart.getTime()) / DAY) * 100 + '% * (100% - 160px) / 100)' }} />
          )}
        </div>
      </div>

      {selected && (
        <div className="p-3 bg-[#16161a] border border-[#27272e] rounded text-sm space-y-1">
          <div className="font-semibold">{selected.title}</div>
          <div className="text-xs text-[#8a8a96]">{new Date(selected.start).toLocaleString()} - {new Date(selected.end).toLocaleString()}</div>
          {selected.category && <div className="text-xs text-[#8a8a96]">Category: {selected.category}</div>}
          {selected.description && <div className="text-xs text-[#8a8a96]">{selected.description}</div>}
        </div>
      )}

      <div className="space-y-1">
        <h2 className="font-semibold text-sm">Sources</h2>
        {sources.map((s) => (
          <div key={s.id} className="flex items-center justify-between p-2 bg-[#16161a] border border-[#27272e] rounded text-xs">
            <span className="truncate">{s.url}</span>
            <button onClick={async () => { await deleteSource(s.id); await refresh(); }} className="text-[#8a8a96] hover:text-red-400">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
