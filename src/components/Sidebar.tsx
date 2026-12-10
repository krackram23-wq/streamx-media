import { useAppStore } from '../store/useAppStore';
import { Home, Tv, List, FolderOpen, Heart, Clock, PlaySquare, Globe, Calendar, Settings as Cog, ChevronLeft, ChevronRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { View } from '../types';

const items: { id: View; label: string; icon: LucideIcon }[] = [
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

export default function Sidebar() {
  const { view, setView, sidebarCollapsed, toggleSidebar } = useAppStore();
  const asideClass =
    'h-full flex-col border-r border-border bg-surface transition-all duration-200 hidden md:flex ' +
    (sidebarCollapsed ? 'w-16' : 'w-[240px]');
  return (
    <aside className={asideClass}>
      <div className="flex h-14 items-center border-b border-border px-4">
        {!sidebarCollapsed && (
          <span className="text-lg font-bold tracking-tight">
            Stream
            <span className="bg-gradient-to-r from-accent via-accent-violet to-accent-cyan bg-clip-text text-transparent">
              X
            </span>
          </span>
        )}
        <button
          onClick={toggleSidebar}
          className="ml-auto rounded-md p-1 text-muted transition-colors hover:bg-elevated hover:text-ink"
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto px-2 py-2" aria-label="Primary">
        {items.map((it) => {
          const Icon = it.icon;
          const active = view === it.id;
          const cls =
            'relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ' +
            (sidebarCollapsed ? 'justify-center px-0 ' : '') +
            (active
              ? 'bg-elevated text-ink'
              : 'text-muted hover:bg-card hover:text-ink');
          return (
            <button
              key={it.id}
              onClick={() => setView(it.id)}
              className={cls}
              aria-current={active ? 'page' : undefined}
              aria-label={it.label}
              title={sidebarCollapsed ? it.label : undefined}
            >
              {active && (
                <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-gradient-to-b from-accent to-accent-cyan" />
              )}
              <Icon size={18} className="shrink-0" />
              {!sidebarCollapsed && <span>{it.label}</span>}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
