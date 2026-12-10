import { useState, useEffect, useCallback } from 'react';
import { saveHistory, loadHistory, clearHistory, deleteHistory } from '../services/historyStorage';
import type { HistoryEntry } from '../types';

export function useHistory() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const refresh = useCallback(async () => { setEntries(await loadHistory()); }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { refresh(); }, [refresh]);
  const record = useCallback(async (e: Omit<HistoryEntry,'id'> & { id?: string }) => {
    const rec: HistoryEntry = { id: e.id || crypto.randomUUID(), ...e } as HistoryEntry;
    await saveHistory(rec);
    await refresh();
  }, [refresh]);
  return { entries, refresh, record, clearAll: async () => { await clearHistory(); await refresh(); }, remove: async (id: string) => { await deleteHistory(id); await refresh(); } };
}
