import { useState } from 'react';
import { Heart, Play } from 'lucide-react';
import VideoPlayer from '../../../components/VideoPlayer';
import { useNowNext } from '../../epg/hooks/useNowNext';
import type { Channel } from '../../../types';

interface HeroSectionProps {
  featured: Channel | null;
  isCurrent: boolean;
  isFavorite: boolean;
  onWatchNow: () => void;
  onToggleFavorite: () => void;
}

function getInitials(name: string): string {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join('');
  return initials || '?';
}

export default function HeroSection({ featured, isCurrent, isFavorite, onWatchNow, onToggleFavorite }: HeroSectionProps) {
  const { current, next, progress } = useNowNext(featured?.id);
  const [logoFailed, setLogoFailed] = useState(false);
  const [prevFeaturedKey, setPrevFeaturedKey] = useState('');

  const featuredKey = `${featured?.id ?? ''}:${featured?.logo ?? ''}`;
  if (featuredKey !== prevFeaturedKey) {
    setPrevFeaturedKey(featuredKey);
    setLogoFailed(false);
  }

  if (!featured) return null;

  const showLogo = Boolean(featured.logo) && !logoFailed;

  return (
    <section className="relative overflow-hidden rounded-3xl border border-border bg-card/60 shadow-2xl shadow-black/30 backdrop-blur">
      <div className="pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 right-0 h-72 w-72 rounded-full bg-accent-violet/20 blur-3xl" />

      <div className="relative grid gap-6 p-5 sm:p-7 lg:grid-cols-[1.05fr_1fr] lg:items-center">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent-cyan">Featured live</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">{featured.name}</h1>
          <p className="mt-3 text-sm font-medium text-muted">
            {featured.group || 'Uncategorized'}
            {featured.playlistId ? ' · Imported playlist' : ''}
          </p>

          {current && (
            <div className="mt-5 max-w-xl rounded-2xl border border-border bg-canvas/60 p-4 backdrop-blur">
              <p className="truncate text-sm font-semibold text-ink">{current.title}</p>
              <p className="mt-1 text-xs text-muted">
                {new Date(current.start).toLocaleTimeString()} – {new Date(current.end).toLocaleTimeString()}
              </p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-border">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-accent to-accent-cyan"
                  style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                />
              </div>
              {next && <p className="mt-3 truncate text-xs text-muted">Next: {next.title}</p>}
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onWatchNow}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent-violet px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent/25 transition hover:brightness-110"
            >
              <Play size={17} className="fill-current" /> Watch now
            </button>
            <button
              type="button"
              onClick={onToggleFavorite}
              aria-label={isFavorite ? `Remove ${featured.name} from favorites` : `Add ${featured.name} to favorites`}
              aria-pressed={isFavorite}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-canvas/60 px-4 py-2.5 text-sm font-semibold text-ink backdrop-blur transition hover:border-accent"
            >
              <Heart size={16} className={isFavorite ? 'fill-accent text-accent' : 'text-muted'} />
              {isFavorite ? 'Favorited' : 'Favorite'}
            </button>
          </div>
        </div>

        <div className="min-w-0">
          {isCurrent ? (
            <div className="overflow-hidden rounded-2xl border border-border bg-black shadow-xl shadow-black/40">
              <VideoPlayer src={featured.url} />
            </div>
          ) : (
            <div className="relative flex min-h-[240px] items-center justify-center overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-elevated via-card to-canvas p-8">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.28),transparent_55%),radial-gradient(circle_at_75%_80%,rgba(139,92,246,0.24),transparent_55%)]" />
              {showLogo ? (
                <img
                  src={featured.logo}
                  alt={`${featured.name} logo`}
                  onError={() => setLogoFailed(true)}
                  className="relative max-h-44 max-w-full object-contain drop-shadow-2xl"
                />
              ) : (
                <span className="relative flex h-28 w-28 items-center justify-center rounded-3xl border border-border bg-canvas/70 text-4xl font-bold text-accent-cyan shadow-2xl backdrop-blur">
                  {getInitials(featured.name)}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
