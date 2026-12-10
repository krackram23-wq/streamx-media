import { useAppStore } from '../store/useAppStore';
import ChannelList from '../features/channels/components/ChannelList';
export default function Favorites() {
  const channels = useAppStore((s) => s.channels.filter((c) => s.favorites.includes(c.id)));
  return <div className="space-y-4"><h1 className="text-2xl font-bold">Favorites</h1>{channels.length ? <ChannelList/> : <p className="text-[#8a8a96]">No favorites yet.</p>}</div>;
}
