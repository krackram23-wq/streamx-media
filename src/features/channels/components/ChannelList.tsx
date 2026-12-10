import { useAppStore } from '../../../store/useAppStore';
import { Heart, Play } from 'lucide-react';

export default function ChannelList() {
  const { channels, search, setSearch, favorites, toggleFavorite, setCurrent, currentChannel, addRecent } = useAppStore();
  const filtered = channels.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()) || (c.tvgId || '').toLowerCase().includes(search.toLowerCase()));
  const groups: string[] = Array.from(new Set(channels.map((c) => c.group || 'Uncategorized')));

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search channels..."
          className="flex-1 bg-[#16161a] border border-[#27272e] rounded px-3 py-2 text-sm" />
      </div>
      <div className="flex gap-2 flex-wrap">
        {groups.map((g) => (
          <button key={g} onClick={() => setSearch(g)}
            className="px-3 py-1 text-xs bg-[#1c1c22] border border-[#27272e] rounded hover:border-[#e50914]">{g}</button>
        ))}
        {search && <button onClick={() => setSearch('')} className="px-3 py-1 text-xs text-[#e50914]">Clear</button>}
      </div>
      <div className="space-y-1">
        {filtered.map((c) => {
          const active = currentChannel?.id === c.id;
          return (
            <div key={c.id} className={'flex items-center gap-3 p-2 rounded border ' + (active ? 'border-[#e50914] bg-[#1c1c22]' : 'border-[#27272e] bg-[#16161a] hover:border-[#e50914]')}>
              <div className="w-10 h-10 bg-[#0a0a0b] rounded flex items-center justify-center overflow-hidden shrink-0">
                {c.logo ? <img src={c.logo} alt={c.name} className="w-full h-full object-contain" loading="lazy"/> : <span className="text-[10px] text-[#8a8a96]">N/A</span>}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm truncate">{c.name}</div>
                <div className="text-xs text-[#8a8a96] truncate">{c.group || 'Uncategorized'}</div>
              </div>
              <button onClick={() => toggleFavorite(c.id)} className="text-[#8a8a96] hover:text-[#e50914]">
                <Heart size={16} className={favorites.includes(c.id) ? 'fill-[#e50914] text-[#e50914]' : ''}/>
              </button>
              <button onClick={() => { setCurrent(c); addRecent(c.id); }} className="text-white hover:text-[#e50914]">
                <Play size={16}/>
              </button>
            </div>
          );
        })}
        {filtered.length === 0 && <p className="text-[#8a8a96]">No channels.</p>}
      </div>
    </div>
  );
}
