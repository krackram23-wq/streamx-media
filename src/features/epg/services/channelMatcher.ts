import type { EpgChannel } from '../types';

export function autoMatch(channels: { id: string; name: string; tvgId?: string; tvgName?: string }[], epgChannels: EpgChannel[]): Record<string, string> {
  const map: Record<string, string> = {};
  const byId = new Map(epgChannels.map((c) => [c.id.toLowerCase(), c.id]));
  const byName = new Map(epgChannels.map((c) => [c.displayName.toLowerCase(), c.id]));
  for (const ch of channels) {
    const candidates = [ch.tvgId, ch.tvgName, ch.name].filter(Boolean).map((x) => (x as string).toLowerCase());
    let matched: string | undefined;
    for (const c of candidates) {
      if (byId.has(c)) { matched = byId.get(c); break; }
      if (byName.has(c)) { matched = byName.get(c); break; }
    }
    if (matched) map[ch.id] = matched;
  }
  return map;
}
