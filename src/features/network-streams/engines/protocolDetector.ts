import type { Protocol } from '../types/networkStream.types';

export function detectProtocol(url: string): Protocol {
  const u = url.toLowerCase().split('?')[0];
  if (u.endsWith('.m3u8')) return 'hls';
  if (u.endsWith('.mpd')) return 'dash';
  if (/\.(mp4|webm|ogg|mov|m4v)(\?|$)/.test(u)) return 'html5';
  if (u.includes('m3u8')) return 'hls';
  if (u.includes('mpd')) return 'dash';
  return 'unknown';
}

export function validateUrl(url: string): string | null {
  const t = url.trim();
  if (!t) return 'URL is required';
  try {
    const parsed = new URL(t);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return 'Only HTTP/HTTPS URLs are supported';
    return null;
  } catch {
    return 'Invalid URL';
  }
}
