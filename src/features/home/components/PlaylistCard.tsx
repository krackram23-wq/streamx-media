import { ListVideo } from 'lucide-react';
import type { PlaylistCardData } from '../dashboardSelectors';

interface PlaylistCardProps {
  card: PlaylistCardData;
  onOpen: () => void;
}

export default function PlaylistCard({ card, onOpen }: PlaylistCardProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="media-card-3d w-72 shrink-0 snap-start rounded-2xl border border-border bg-card/70 p-4 text-left shadow-lg shadow-black/25 backdrop-blur transition hover:border-accent/70"
    >
      <span className="flex items-start justify-between gap-3">
        <span className="media-card-logo flex h-11 w-11 items-center justify-center rounded-xl bg-surface text-accent-cyan">
          <ListVideo size={20} />
        </span>
        <span className="flex items-center gap-1.5 text-xs font-medium text-muted">
          <span className={`h-2 w-2 rounded-full ${card.enabled ? 'bg-accent-cyan' : 'bg-muted'}`} />
          {card.enabled ? 'Enabled' : 'Disabled'}
        </span>
      </span>
      <span className="mt-4 block truncate text-base font-semibold text-ink">{card.name}</span>
      <span className="mt-1 block text-sm text-muted">
        {card.channelCount} {card.channelCount === 1 ? 'channel' : 'channels'}
      </span>
      <span className="mt-3 block text-xs text-muted">
        Refreshed {new Date(card.lastRefreshed).toLocaleDateString()}
      </span>
    </button>
  );
}
