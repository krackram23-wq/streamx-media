export interface HistoryEntry {
  id: string;
  name: string;
  url: string;
  type: 'channel' | 'stream';
  lastPlayed: number;
  duration?: number;
  position?: number;
  isLive?: boolean;
}
