import { useState } from 'react';
import { useNetworkStreams } from '../hooks/useNetworkStreams';
import { useAppStore } from '../../../store/useAppStore';
import { Play, Save, Trash2, Heart, Search } from 'lucide-react';
import { validateUrl } from '../engines/protocolDetector';

export default function NetworkStreamManager() {
  const { streams, loading, add, remove, update, markPlayed } = useNetworkStreams();
  const setCurrent = useAppStore((s) => s.setCurrent);
  const [url, setUrl] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [logo, setLogo] = useState('');
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

  const playNow = () => {
    const err = validateUrl(url);
    if (err) { setError(err); return; }
    setError(null);
    setCurrent({ id: 'net-' + Date.now(), name: name || url, url, logo, group: category });
  };

  const save = async () => {
    const err = validateUrl(url);
    if (err) { setError(err); return; }
    await add({ name: name || url, url, category, logo });
    setUrl(''); setName(''); setCategory(''); setLogo('');
  };

  const filtered = streams.filter((s) => s.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Network Streams</h1>

      <div className="bg-[#16161a] border border-[#27272e] rounded-lg p-4 space-y-3">
        <div className="grid md:grid-cols-2 gap-2">
          <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Stream URL"
            className="bg-[#0a0a0b] border border-[#27272e] rounded px-3 py-2 text-sm" />
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Stream name"
            className="bg-[#0a0a0b] border border-[#27272e] rounded px-3 py-2 text-sm" />
          <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category (optional)"
            className="bg-[#0a0a0b] border border-[#27272e] rounded px-3 py-2 text-sm" />
          <input value={logo} onChange={(e) => setLogo(e.target.value)} placeholder="Logo URL (optional)"
            className="bg-[#0a0a0b] border border-[#27272e] rounded px-3 py-2 text-sm" />
        </div>
        {error && <p className="text-sm text-red-400">{error}</p>}
        <div className="flex gap-2">
          <button onClick={playNow} className="px-4 py-2 bg-[#1c1c22] border border-[#27272e] rounded flex items-center gap-2 hover:border-[#e50914]">
            <Play size={16}/> Play Now
          </button>
          <button onClick={save} className="px-4 py-2 bg-[#e50914] rounded flex items-center gap-2">
            <Save size={16}/> Save Stream
          </button>
        </div>
      </div>

      <div className="flex gap-2">
        <Search size={16} className="text-[#8a8a96] mt-2"/>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search saved streams..."
          className="flex-1 bg-[#16161a] border border-[#27272e] rounded px-3 py-2 text-sm" />
      </div>

      {loading && <p className="text-[#8a8a96]">Loading...</p>}
      <div className="space-y-2">
        {filtered.map((s) => (
          <div key={s.id} className="flex items-center gap-3 p-3 bg-[#16161a] border border-[#27272e] rounded">
            <div className="w-10 h-10 bg-[#0a0a0b] rounded flex items-center justify-center overflow-hidden shrink-0">
              {s.logo ? <img src={s.logo} alt={s.name} className="w-full h-full object-contain"/> : <span className="text-[10px] text-[#8a8a96]">N/A</span>}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm truncate">{s.name}</div>
              <div className="text-xs text-[#8a8a96] truncate">{s.protocol.toUpperCase()} · {s.category || 'Uncategorized'}</div>
            </div>
            <button onClick={() => update(s.id, { favorite: !s.favorite })} className="text-[#8a8a96] hover:text-[#e50914]">
              <Heart size={16} className={s.favorite ? 'fill-[#e50914] text-[#e50914]' : ''}/>
            </button>
            <button onClick={() => { setCurrent({ id: s.id, name: s.name, url: s.url, logo: s.logo, group: s.category }); markPlayed(s.id); }} className="text-white hover:text-[#e50914]">
              <Play size={16}/>
            </button>
            <button onClick={() => remove(s.id)} className="text-[#8a8a96] hover:text-red-400">
              <Trash2 size={14}/>
            </button>
          </div>
        ))}
        {filtered.length === 0 && !loading && <p className="text-[#8a8a96]">No saved streams.</p>}
      </div>
    </div>
  );
}
