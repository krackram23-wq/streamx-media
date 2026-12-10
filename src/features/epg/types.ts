export interface EpgProgramme { id: string; channelId: string; title: string; description?: string; start: number; end: number; category?: string; }
export interface EpgChannel { id: string; displayName: string; icon?: string; }
export interface EpgSource { id: string; url: string; enabled: boolean; lastUpdate?: number; }
