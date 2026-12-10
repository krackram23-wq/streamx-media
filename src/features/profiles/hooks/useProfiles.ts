import { useState, useEffect, useCallback } from 'react';
import { saveProfile, loadProfiles, deleteProfile } from '../services/profileStorage';
import type { Profile } from '../types';

export function useProfiles() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [currentId, setCurrentId] = useState<string>(() => localStorage.getItem('streamx-current-profile') || 'default');
  const refresh = useCallback(async () => {
    let ps = await loadProfiles();
    if (ps.length === 0) {
      const def: Profile = { id: 'default', name: 'Default', avatar: '👤', createdAt: Date.now() };
      await saveProfile(def); ps = [def];
    }
    setProfiles(ps);
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { refresh(); }, [refresh]);
  const create = useCallback(async (name: string, avatar: string) => {
    const p: Profile = { id: crypto.randomUUID(), name, avatar, createdAt: Date.now() };
    await saveProfile(p); await refresh(); return p;
  }, [refresh]);
  const switchProfile = useCallback((id: string) => { setCurrentId(id); localStorage.setItem('streamx-current-profile', id); }, []);
  const remove = useCallback(async (id: string) => { if (id === 'default') return; await deleteProfile(id); await refresh(); }, [refresh]);
  return { profiles, currentId, create, switchProfile, remove, refresh };
}
