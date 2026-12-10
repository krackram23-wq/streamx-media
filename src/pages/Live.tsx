import VideoPlayer from '../components/VideoPlayer';
import { useAppStore } from '../store/useAppStore';
import ChannelList from '../features/channels/components/ChannelList';
export default function Live() {
  const current = useAppStore((s) => s.currentChannel);
  return <div className="space-y-4"><h1 className="text-2xl font-bold">Live TV</h1><VideoPlayer src={current?.url}/><ChannelList/></div>;
}
