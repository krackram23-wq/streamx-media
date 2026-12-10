import { useState, useEffect, useCallback } from 'react';
import { detectProtocol } from '../engines/protocolDetector';
import { saveNetworkStream, loadNetworkStreams, deleteNetworkStream } from '../services/networkStreamStorage';
import type { NetworkStreamRecord, Protocol } from '../types/networkStream.types';

export function useNetworkStreams() {
  const [streams, setStreams] = useState<NetworkStreamRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    setStreams(await loadNetworkStreams());
    setLoading(false);
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { refresh(); }, [refresh]);

  const add = useCallback(async (data: Omit<NetworkStreamRecord, 'id' | 'createdAt' | 'protocol' | 'favorite'> & { favorite?: boolean }) => {
    const record: NetworkStreamRecord = {
      id: crypto.randomUUID(),
      name: data.name,
      url: data.url,
      protocol: detectProtocol(data.url),
      category: data.category,
      logo: data.logo,
      description: data.description,
      favorite: data.favorite ?? false,
      createdAt: Date.now(),
    };
    await saveNetworkStream(record);
    await refresh();
    return record;
  }, [refresh]);

  const update = useCallback(async (id: string, patch: Partial<NetworkStreamRecord>) => {
    const s = streams.find((x) => x.id === id);
    if (!s) return;
    await saveNetworkStream({ ...s, ...patch, protocol: patch.url ? detectProtocol(patch.url) : s.protocol });
    await refresh();
  }, [streams, refresh]);

  const remove = useCallback(async (id: string) => {
    await deleteNetworkStream(id);
    await refresh();
  }, [refresh]);

  const markPlayed = useCallback(async (id: string) => {
    const s = streams.find((x) => x.id === id);
    if (!s) return;
    await saveNetworkStream({ ...s, lastPlayed: Date.now() });
    await refresh();
  }, [streams, refresh]);

  return { streams, loading, refresh, add, update, remove, markPlayed, detectProtocol: (u: string): Protocol => detectProtocol(u) };
}
