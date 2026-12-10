import { useState, useEffect } from 'react';
import { loadProgrammes } from '../services/epgStorage';
import { loadMappings } from '../services/mappingStorage';
import type { EpgProgramme } from '../types';

export function useNowNext(channelId?: string) {
  const [current, setCurrent] = useState<EpgProgramme | null>(null);
  const [next, setNext] = useState<EpgProgramme | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let mounted = true;
    const update = async () => {
      const mappings = await loadMappings();
      const epgId = channelId ? mappings[channelId] : undefined;
      if (!epgId) { if (mounted) { setCurrent(null); setNext(null); setProgress(0); } return; }
      const progs = (await loadProgrammes()).filter((p) => p.channelId === epgId).sort((a,b)=>a.start-b.start);
      const now = Date.now();
      const cur = progs.find((p) => p.start <= now && p.end > now) || null;
      const nx = cur ? progs.find((p) => p.start >= cur.end) || null : progs.find((p) => p.start > now) || null;
      const prog = cur ? Math.min(100, Math.max(0, ((now - cur.start) / (cur.end - cur.start)) * 100)) : 0;
      if (mounted) { setCurrent(cur); setNext(nx); setProgress(prog); }
    };
    update();
    const t = setInterval(update, 30000);
    return () => { mounted = false; clearInterval(t); };
  }, [channelId]);

  return { current, next, progress };
}
