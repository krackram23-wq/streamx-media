export interface Profile { id: string; name: string; avatar: string; createdAt: number; }
export interface ProfileData { favorites: string[]; recent: string[]; settings?: any; }
