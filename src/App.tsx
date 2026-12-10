import './index.css'
import Layout from './components/Layout';
import Home from './pages/Home';
import Live from './pages/Live';
import Channels from './pages/Channels';
import Categories from './pages/Categories';
import Favorites from './pages/Favorites';
import Recent from './pages/Recent';
import Playlists from './pages/Playlists';
import Network from './pages/Network';
import Guide from './pages/Guide';
import Settings from './pages/Settings';
import GlobalSearch from './features/search/components/GlobalSearch';
import { useAppStore } from './store/useAppStore';

export default function App() {
  const view = useAppStore((s) => s.view);
  const Page = { home: Home, live: Live, channels: Channels, categories: Categories, favorites: Favorites, recent: Recent, playlists: Playlists, network: Network, guide: Guide, settings: Settings }[view];
  return <Layout view={view}><Page/><GlobalSearch/></Layout>;
}
