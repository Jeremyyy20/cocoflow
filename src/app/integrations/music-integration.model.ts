export type MusicProvider = 'spotify' | 'deezer' | 'none';

export interface MusicIntegration {
  id: string;
  provider: MusicProvider;
  isConnected: boolean;
  userEmail?: string;
  config: {
    accessToken?: string;
    refreshToken?: string;
    expiresAt?: Date;
  };
  features: {
    playback: boolean;
    playlists: boolean;
    recommendations: boolean;
  };
}

export interface MusicProviderInfo {
  name: string;
  icon: string;
  color: string;
  description: string;
  features: string[];
}
