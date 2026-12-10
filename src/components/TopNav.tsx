import { Search, Settings as Cog, Home, Tv, List, FolderOpen, Heart, Clock, PlaySquare, Globe, Calendar } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useProfiles } from '../features/profiles/hooks/useProfiles';
import type { View } from '../types';

const quickNav: { id: View; label: string; icon: LucideIcon }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'live', label: 'Live TV', icon: Tv },
  { id: 'channels', label: 'All Channels', icon: List },
  { id: 'categories', label: 'Categories', icon: FolderOpen },
  { id: 'favorites', label: 'Favorites', icon: Heart },
  { id: 'recent', label: 'Recently Watched', icon: Clock },
  { id: 'playlists', label: 'Playlists', icon: PlaySquare },
  { id: 'network', label: 'Network Streams', icon: Globe },
  { id: 'guide', label: 'TV Guide', icon: Calendar },
  { id: 'settings', label: 'Settings', icon: Cog },
];

export default function TopNav() {
  const { view, setView } = useAppStore();
  const { profiles, currentId, switchProfile } = useProfiles();
  const current = profiles.find((p) => p.id === currentId);

  const openSearch = () => window.dispatchEvent(new Event('streamx:open-search'));

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-canvas/80 backdrop-blur">
      <div className="flex h-14 items-center gap-3 px-4">
        <button
          onClick={openSearch}
          className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-muted transition-colors hover:border-accent/60 hover:text-ink sm:max-w-md"
          aria-label="Search channels and streams (Control K)"
        >
          <Search size={16} className="shrink-0" />
          <span className="truncate">Search channels, streams...</span>
          <kbd className="ml-auto hidden shrink-0 rounded border border-border bg-card px-1.5 py-0.5 text-[10px] font-medium text-muted sm:block">
            Ctrl K
          </kbd>
        </button>

        <div className="ml-auto flex items-center gap-2">
          <label className="flex items-center gap-2 rounded-lg border border-border bg-surface px-2.5 py-2 text-sm text-ink">
            <span aria-hidden="true">{current?.avatar ?? '👤'}</span>
            <span className="sr-only">Switch profile</span>
            <select
              value={currentId}
              onChange={(e) => switchProfile(e.target.value)}
              className="max-w-[10rem] cursor-pointer bg-transparent outline-none"
              aria-label="Switch profile"
            >
              {profiles.map((p) => (
                <option key={p.id} value={p.id} className="bg-card text-ink">
                  {p.name}
                </option>
              ))}
            </select>
          </label>

          <button
            onClick={() => setView('settings')}
            className="rounded-lg border border-border bg-surface p-2 text-muted transition-colors hover:border-accent/60 hover:text-ink"
            aria-label="Settings"
            title="Settings"
          >
            <Cog size={18} />
          </button>
        </div>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 pb-2 md:hidden" aria-label="Quick navigation">
        {quickNav.map((it) => {
          const Icon = it.icon;
          const active = view === it.id;
          return (
            <button
              key={it.id}
              onClick={() => setView(it.id)}
              aria-current={active ? 'page' : undefined}
              className={
                'flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs transition-colors ' +
                (active ? 'bg-elevated text-ink' : 'text-muted hover:bg-surface hover:text-ink')
              }
            >
              <Icon size={14} />
              <span>{it.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
