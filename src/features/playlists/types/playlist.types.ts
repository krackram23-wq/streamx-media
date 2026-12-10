export interface ParsedChannel {
  id: string;
  name: string;
  url: string;
  logo?: string;
  group?: string;
  tvgId?: string;
  tvgName?: string;
  number?: number;
  catchup?: string;
  valid: boolean;
  duplicate?: boolean;
}

export interface ParsedPlaylist {
  name: string;
  channels: ParsedChannel[];
  diagnostics: {
    total: number;
    valid: number;
    invalid: number;
    duplicates: number;
    missingLogo: number;
    missingTvgId: number;
    missingGroup: number;
    durationMs: number;
  };
}

export interface PlaylistRecord {
  id: string;
  name: string;
  source: 'file' | 'url' | 'manual';
  sourceUrl?: string;
  channels: ParsedChannel[];
  enabled: boolean;
  createdAt: number;
  lastRefreshed: number;
  diagnostics?: ParsedPlaylist['diagnostics'];
}
