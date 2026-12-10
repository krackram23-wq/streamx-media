export type Protocol = 'hls' | 'dash' | 'html5' | 'unknown';

export interface NetworkStreamRecord {
  id: string;
  name: string;
  url: string;
  protocol: Protocol;
  category?: string;
  logo?: string;
  description?: string;
  favorite: boolean;
  createdAt: number;
  lastPlayed?: number;
}
