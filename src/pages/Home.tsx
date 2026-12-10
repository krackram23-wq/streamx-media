import { useAppStore } from '../store/useAppStore';
import VideoPlayer from '../components/VideoPlayer';

export default function Home() {
  const { channels, favorites, recent, playlists, networkStreams, currentChannel } = useAppStore();
  const favChannels = channels.filter((c) => favorites.includes(c.id));
  const recentChannels = recent.map((id) => channels.find((c) => c.id === id)).filter(Boolean);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Home</h1>
      <VideoPlayer src={currentChannel?.url} />
      {favChannels.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold mb-2">Favorite Channels</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">{favChannels.map((c) => <div key={c.id} className="p-2 bg-[#16161a] border border-[#27272e] rounded text-sm truncate">{c.name}</div>)}</div>
        </section>
      )}
      {recentChannels.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold mb-2">Recently Watched</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">{recentChannels.map((c: any) => <div key={c.id} className="p-2 bg-[#16161a] border border-[#27272e] rounded text-sm truncate">{c.name}</div>)}</div>
        </section>
      )}
      {playlists.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold mb-2">My Playlists</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">{playlists.map((p) => <div key={p.id} className="p-2 bg-[#16161a] border border-[#27272e] rounded text-sm truncate">{p.name}</div>)}</div>
        </section>
      )}
      {networkStreams.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold mb-2">Network Streams</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">{networkStreams.map((s) => <div key={s.id} className="p-2 bg-[#16161a] border border-[#27272e] rounded text-sm truncate">{s.name}</div>)}</div>
        </section>
      )}
    </div>
  );
}
