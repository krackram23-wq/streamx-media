import type { EpgChannel, EpgProgramme } from '../types';

export function parseXmltv(xml: string): { channels: EpgChannel[]; programmes: EpgProgramme[] } {
  const doc = new DOMParser().parseFromString(xml, 'text/xml');
  const channels: EpgChannel[] = [];
  doc.querySelectorAll('channel').forEach((ch) => {
    const id = ch.getAttribute('id') || '';
    const name = ch.querySelector('display-name')?.textContent?.trim() || id;
    const icon = ch.querySelector('icon')?.getAttribute('src') || undefined;
    channels.push({ id, displayName: name, icon });
  });
  const programmes: EpgProgramme[] = [];
  doc.querySelectorAll('programme').forEach((p) => {
    const channelId = p.getAttribute('channel') || '';
    const start = parseTime(p.getAttribute('start') || '');
    const end = parseTime(p.getAttribute('stop') || '');
    if (!start || !end) return;
    programmes.push({
      id: channelId + '-' + start,
      channelId,
      title: p.querySelector('title')?.textContent?.trim() || 'Untitled',
      description: p.querySelector('desc')?.textContent?.trim(),
      start, end,
      category: p.querySelector('category')?.textContent?.trim(),
    });
  });
  return { channels, programmes };
}

function parseTime(s: string): number {
  // format YYYYMMDDHHMMSS +0000
  const m = s.match(/^(\d{14})(?:\s*([+-]\d{4}))?/);
  if (!m) return 0;
  const d = m[1];
  const offset = m[2] || '+0000';
  const iso = `${d.slice(0,4)}-${d.slice(4,6)}-${d.slice(6,8)}T${d.slice(8,10)}:${d.slice(10,12)}:${d.slice(12,14)}${offset.slice(0,3)}:${offset.slice(3)}`;
  return new Date(iso).getTime();
}
