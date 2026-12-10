import type { ParsedChannel, ParsedPlaylist } from '../types/playlist.types';

function stripBom(s: string) { return s.replace(/^\uFEFF/, ''); }

function parseAttrs(line: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  // match key="value" or key=value
  const re = /([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s,]+))/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line)) !== null) {
    const key = m[1];
    const val = m[2] ?? m[3] ?? m[4] ?? '';
    attrs[key.toLowerCase()] = val;
  }
  return attrs;
}

function sanitizeUrl(u: string): string | null {
  const t = u.trim();
  if (!t) return null;
  try {
    const parsed = new URL(t, window.location.href);
    if (parsed.protocol === 'javascript:' || parsed.protocol === 'file:' || parsed.protocol === 'data:') return null;
    return parsed.href;
  } catch {
    return null;
  }
}

export function parseM3U(text: string, name = 'Imported Playlist'): ParsedPlaylist {
  const start = performance.now();
  const lines = stripBom(text).split(/\r?\n/);
  const channels: ParsedChannel[] = [];
  let current: Partial<ParsedChannel> | null = null;
  const seenUrls = new Set<string>();

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('#EXTM3U')) continue;
    if (line.startsWith('#EXTINF')) {
      const attrs = parseAttrs(line);
      const commaIdx = line.lastIndexOf(',');
      const displayName = commaIdx >= 0 ? line.slice(commaIdx + 1).trim() : '';
      current = {
        name: attrs['tvg-name'] || attrs['tvgname'] || displayName || 'Unknown Channel',
        logo: attrs['tvg-logo'] || attrs['tvglogo'] || undefined,
        tvgId: attrs['tvg-id'] || attrs['tvgid'] || undefined,
        tvgName: attrs['tvg-name'] || undefined,
        group: attrs['group-title'] || attrs['grouptitle'] || undefined,
        number: attrs['tvg-chno'] ? Number(attrs['tvg-chno']) : (attrs['channel-number'] ? Number(attrs['channel-number']) : undefined),
        catchup: attrs['catchup'] || undefined,
      };
      continue;
    }
    if (line.startsWith('#')) continue;
    // URL line
    const url = sanitizeUrl(line);
    if (url) {
      const ch: ParsedChannel = {
        id: (current?.tvgId || current?.name || url) + '-' + channels.length,
        name: current?.name || 'Unknown Channel',
        url,
        logo: current?.logo,
        group: current?.group,
        tvgId: current?.tvgId,
        tvgName: current?.tvgName,
        number: current?.number,
        catchup: current?.catchup,
        valid: true,
      };
      if (seenUrls.has(url)) ch.duplicate = true;
      seenUrls.add(url);
      channels.push(ch);
      current = null;
    } else {
      if (current) {
        // invalid url
        channels.push({
          id: 'invalid-' + channels.length,
          name: current.name || 'Unknown Channel',
          url: line,
          logo: current.logo,
          group: current.group,
          tvgId: current.tvgId,
          valid: false,
        });
        current = null;
      }
    }
  }

  // dedup flag
  const urlCount = new Map<string, number>();
  channels.forEach((c) => urlCount.set(c.url, (urlCount.get(c.url) || 0) + 1));
  channels.forEach((c) => { if ((urlCount.get(c.url) || 0) > 1) c.duplicate = true; });

  const valid = channels.filter((c) => c.valid).length;
  const duplicates = channels.filter((c) => c.duplicate).length;
  const diag = {
    total: channels.length,
    valid,
    invalid: channels.length - valid,
    duplicates,
    missingLogo: channels.filter((c) => !c.logo).length,
    missingTvgId: channels.filter((c) => !c.tvgId).length,
    missingGroup: channels.filter((c) => !c.group).length,
    durationMs: Math.round(performance.now() - start),
  };
  return { name, channels, diagnostics: diag };
}
