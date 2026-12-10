import { useMemo } from 'react';
import { Upload } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { usePlaylists } from '../features/playlists/hooks/usePlaylists';
import { useNetworkStreams } from '../features/network-streams/hooks/useNetworkStreams';
import type { Channel } from '../types';
import type { NetworkStreamRecord } from '../features/network-streams/types/networkStream.types';
import {
  selectContinueWatching,
  selectFavoriteChannels,
  selectFeaturedChannel,
  selectPlaylistCards,
  selectRecentlyAdded,
  selectRecentlyWatched,
} from '../features/home/dashboardSelectors';
import HeroSection from '../features/home/components/HeroSection';
import MediaCard from '../features/home/components/MediaCard';
import MediaCarousel from '../features/home/components/MediaCarousel';
import PlaylistCard from '../features/home/components/PlaylistCard';
import EmptyState from '../features/home/components/EmptyState';

export default function Home() {
  const channels = useAppStore((s) => s.channels);
  const favorites = useAppStore((s) => s.favorites);
  const recent = useAppStore((s) => s.recent);
  const currentChannel = useAppStore((s) => s.currentChannel);
  const setCurrent = useAppStore((s) => s.setCurrent);
  const addRecent = useAppStore((s) => s.addRecent);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const setView = useAppStore((s) => s.setView);

  const { playlists: playlistRecords } = usePlaylists();
  const { streams: networkStreams, markPlayed, update: updateNetworkStream } = useNetworkStreams();

  const featured = useMemo(
    () => selectFeaturedChannel({ currentChannel, recent, channels }),
    [currentChannel, recent, channels],
  );
  const continueWatching = useMemo(
    () => selectContinueWatching({ channels, favorites, recent, currentChannel }),
    [channels, favorites, recent, currentChannel],
  );
  const favoriteChannels = useMemo(
    () => selectFavoriteChannels({ channels, favorites, recent, currentChannel }),
    [channels, favorites, recent, currentChannel],
  );
  const recentlyWatched = useMemo(
    () => selectRecentlyWatched({ channels, favorites, recent, currentChannel }),
    [channels, favorites, recent, currentChannel],
  );
  const recentlyAdded = useMemo(() => selectRecentlyAdded(playlistRecords), [playlistRecords]);
  const playlistCards = useMemo(() => selectPlaylistCards(playlistRecords), [playlistRecords]);

  const playNetworkStream = (stream: NetworkStreamRecord) => {
    setCurrent({ id: stream.id, name: stream.name, url: stream.url, logo: stream.logo, group: stream.category });
    void markPlayed(stream.id);
  };

  const playChannel = (channel: Channel) => {
    const stream = networkStreams.find((item) => item.id === channel.id);
    if (stream) {
      playNetworkStream(stream);
      return;
    }
    setCurrent(channel);
    addRecent(channel.id);
  };

  const hasDashboardContent = channels.length > 0 || playlistRecords.length > 0 || networkStreams.length > 0;

  if (!hasDashboardContent) {
    return (
      <div className="space-y-6">
        <EmptyState
          icon={Upload}
          title="Start watching"
          description="Import an M3U playlist to populate your channels, or add a network stream to save it here."
          primaryCta={{ label: 'Import a playlist', onClick: () => setView('playlists') }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <HeroSection
        featured={featured}
        isCurrent={Boolean(featured && currentChannel && featured.id === currentChannel.id)}
        isFavorite={Boolean(featured && favorites.includes(featured.id))}
        onWatchNow={() => {
          if (featured) playChannel(featured);
        }}
        onToggleFavorite={() => {
          if (featured) toggleFavorite(featured.id);
        }}
      />

      {continueWatching.length > 0 && (
        <MediaCarousel title="Continue Watching" subtitle="Pick up where you left off">
          {continueWatching.map((channel) => (
            <MediaCard
              key={channel.id}
              channel={channel}
              isFavorite={favorites.includes(channel.id)}
              isCurrent={currentChannel?.id === channel.id}
              onPlay={() => playChannel(channel)}
              onToggleFavorite={() => toggleFavorite(channel.id)}
            />
          ))}
        </MediaCarousel>
      )}

      {favoriteChannels.length > 0 && (
        <MediaCarousel title="Favorite Channels" subtitle="Channels you marked as favorites">
          {favoriteChannels.map((channel) => (
            <MediaCard
              key={channel.id}
              channel={channel}
              isFavorite={favorites.includes(channel.id)}
              isCurrent={currentChannel?.id === channel.id}
              onPlay={() => playChannel(channel)}
              onToggleFavorite={() => toggleFavorite(channel.id)}
            />
          ))}
        </MediaCarousel>
      )}

      {recentlyAdded.length > 0 && (
        <MediaCarousel title="Recently Added" subtitle="Latest channels from your newest playlist">
          {recentlyAdded.map((channel, index) => (
            <MediaCard
              key={`${channel.id}-${index}`}
              channel={channel}
              isFavorite={favorites.includes(channel.id)}
              isCurrent={currentChannel?.id === channel.id}
              onPlay={() => playChannel(channel)}
              onToggleFavorite={() => toggleFavorite(channel.id)}
            />
          ))}
        </MediaCarousel>
      )}

      {playlistCards.length > 0 && (
        <MediaCarousel title="My Playlists" subtitle="Imported sources and channel counts">
          {playlistCards.map((card) => (
            <PlaylistCard key={card.id} card={card} onOpen={() => setView('playlists')} />
          ))}
        </MediaCarousel>
      )}

      {recentlyWatched.length > 0 && (
        <MediaCarousel title="Recently Watched" subtitle="Your most recent playback">
          {recentlyWatched.map((channel) => (
            <MediaCard
              key={channel.id}
              channel={channel}
              variant="wide"
              isFavorite={favorites.includes(channel.id)}
              isCurrent={currentChannel?.id === channel.id}
              onPlay={() => playChannel(channel)}
              onToggleFavorite={() => toggleFavorite(channel.id)}
            />
          ))}
        </MediaCarousel>
      )}

      {networkStreams.length > 0 && (
        <MediaCarousel title="Network Streams" subtitle="Saved streams outside your playlists">
          {networkStreams.map((stream) => (
            <MediaCard
              key={stream.id}
              channel={{ id: stream.id, name: stream.name, url: stream.url, logo: stream.logo, group: stream.category }}
              isFavorite={stream.favorite}
              isCurrent={currentChannel?.id === stream.id}
              onPlay={() => playNetworkStream(stream)}
              onToggleFavorite={() => void updateNetworkStream(stream.id, { favorite: !stream.favorite })}
            />
          ))}
        </MediaCarousel>
      )}
    </div>
  );
}
