import { useAppStore } from '../store/useAppStore';
import { Home, Tv, List, FolderOpen, Heart, Clock, PlaySquare, Globe, Calendar, Settings as Cog, ChevronLeft, ChevronRight } from 'lucide-react';
import type { View } from '../types';

const items: { id: View; label: string; icon: any }[] = [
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
  const asideClass = (sidebarCollapsed ? 'w-16' : 'w-[220px]') + ' transition-all duration-300 bg-[#111113] border-r border-[#27272e] flex flex-col h-full';
  return (
    <aside className={asideClass}>
      <div className="h-14 flex items-center px-4 border-b border-[#27272e]">
        {!sidebarCollapsed && <span className="font-bold text-lg tracking-tight">Stream<span className="text-[#e50914]">X</span></span>}
        <button onClick={toggleSidebar} className="ml-auto text-[#8a8a96] hover:text-white">
          {sidebarCollapsed ? <ChevronRight size={18}/> : <ChevronLeft size={18}/>}
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto py-2">
        {items.map((it) => {
          const Icon = it.icon;
          const active = view === it.id;
          const cls = 'w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ' + (active ? 'bg-[#1c1c22] text-white border-l-2 border-[#e50914]' : 'text-[#8a8a96] hover:text-white hover:bg-[#16161a]');
          return (
            <button key={it.id} onClick={() => setView(it.id)} className={cls}>
              <Icon size={18}/>
              {!sidebarCollapsed && <span>{it.label}</span>}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
