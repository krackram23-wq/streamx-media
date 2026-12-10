import { useState } from 'react';
import { Heart, Play } from 'lucide-react';
import type { Channel } from '../../../types';

interface MediaCardProps {
  channel: Channel;
  isFavorite: boolean;
  isCurrent: boolean;
  onPlay: () => void;
  onToggleFavorite: () => void;
  variant?: 'poster' | 'wide';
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

export default function MediaCard({
  channel,
  isFavorite,
  isCurrent,
  onPlay,
  onToggleFavorite,
  variant = 'poster',
}: MediaCardProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const showLogo = Boolean(channel.logo) && !logoFailed;
  const isWide = variant === 'wide';

  return (
    <div
      className={`media-card-3d group relative shrink-0 snap-start overflow-hidden rounded-2xl border bg-card/70 shadow-lg shadow-black/25 backdrop-blur ${
        isWide ? 'w-72 aspect-[16/9]' : 'w-40 aspect-[4/3] sm:w-48 lg:w-56'
      } ${isCurrent ? 'border-accent ring-2 ring-accent/70' : 'border-border'}`}
    >
      <button
        type="button"
        onClick={onPlay}
        aria-label={`Play ${channel.name}`}
        className="absolute inset-0 block h-full w-full text-left"
      >
        {isWide ? (
          <span className="flex h-full items-center gap-4 p-4">
            <span className="media-card-logo flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface p-2">
              {showLogo ? (
                <img
                  src={channel.logo}
                  alt=""
                  loading="lazy"
                  onError={() => setLogoFailed(true)}
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <span className="text-lg font-bold text-accent-cyan">{getInitials(channel.name)}</span>
              )}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-ink">{channel.name}</span>
              <span className="mt-1 block truncate text-xs text-muted">{channel.group || 'Uncategorized'}</span>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-accent-cyan">
                <Play size={13} className="fill-current" /> Play
              </span>
            </span>
          </span>
        ) : (
          <span className="flex h-full flex-col p-3">
            <span className="media-card-logo flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-xl bg-surface/80 p-3">
              {showLogo ? (
                <img
                  src={channel.logo}
                  alt=""
                  loading="lazy"
                  onError={() => setLogoFailed(true)}
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <span className="text-2xl font-bold text-accent-cyan">{getInitials(channel.name)}</span>
              )}
            </span>
            <span className="mt-3 block truncate text-sm font-semibold text-ink">{channel.name}</span>
            <span className="mt-0.5 block truncate text-xs text-muted">{channel.group || 'Uncategorized'}</span>
          </span>
        )}
      </button>

      {isCurrent && (
        <span className="absolute left-3 top-3 z-10 rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
          Playing
        </span>
      )}

      <button
        type="button"
        onClick={onToggleFavorite}
        aria-label={isFavorite ? `Remove ${channel.name} from favorites` : `Add ${channel.name} to favorites`}
        aria-pressed={isFavorite}
        className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-canvas/70 text-ink backdrop-blur transition hover:border-accent"
      >
        <Heart size={16} className={isFavorite ? 'fill-accent text-accent' : 'text-muted'} />
      </button>
    </div>
  );
}
