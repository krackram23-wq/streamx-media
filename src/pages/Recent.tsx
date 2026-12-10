import { useHistory } from '../features/history/hooks/useHistory';

export default function Recent() {
  const { entries, remove, clearAll } = useHistory();
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Recently Watched</h1>
        {entries.length > 0 && <button onClick={clearAll} className="text-sm text-[#8a8a96] hover:text-white">Clear all</button>}
      </div>
      <div className="space-y-1">
        {entries.map((e) => (
          <div key={e.id} className="flex items-center justify-between p-2 bg-[#16161a] border border-[#27272e] rounded text-sm">
            <span>{e.name} <span className="text-xs text-[#8a8a96]">{e.isLive ? 'Live' : e.position ? `Resume ${Math.round(e.position)}s` : ''}</span></span>
            <button onClick={() => remove(e.id)} className="text-[#8a8a96] hover:text-red-400 text-xs">Remove</button>
          </div>
        ))}
        {entries.length === 0 && <p className="text-[#8a8a96]">No history.</p>}
      </div>
    </div>
  );
}
