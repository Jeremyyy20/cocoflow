import { Injectable, signal } from '@angular/core';
import { MusicIntegration, MusicProvider, MusicProviderInfo } from './music-integration.model';

@Injectable({
  providedIn: 'root'
})
export class MusicIntegrationService {
  private musicIntegrationSignal = signal<MusicIntegration | null>(null);
  
  musicIntegration = this.musicIntegrationSignal.asReadonly();

  readonly providers: Record<MusicProvider, MusicProviderInfo> = {
    spotify: {
      name: 'Spotify',
      icon: '🎵',
      color: '#1DB954',
      description: 'Connecte ton compte Spotify Premium pour écouter de la musique pendant tes études',
      features: [
        'Lecture de musique en arrière-plan',
        'Accès à tes playlists',
        'Recommandations personnalisées',
        'Mode focus avec musique d\'étude'
      ]
    },
    deezer: {
      name: 'Deezer',
      icon: '🎧',
      color: '#FF0092',
      description: 'Connecte ton compte Deezer pour profiter de ta musique préférée',
      features: [
        'Streaming haute qualité',
        'Flow personnalisé',
        'Playlists de concentration',
        'Podcasts éducatifs'
      ]
    },
    none: {
      name: 'Aucun',
      icon: '🔇',
      color: '#6b7280',
      description: 'Pas de service musical connecté',
      features: []
    }
  };

  constructor() {
    // Charge la configuration sauvegardée
    this.loadSavedIntegration();
  }

  selectProvider(provider: MusicProvider): MusicIntegration {
    const integration: MusicIntegration = {
      id: Date.now().toString(),
      provider,
      isConnected: false,
      config: {},
      features: {
        playback: false,
        playlists: false,
        recommendations: false
      }
    };
    
    this.musicIntegrationSignal.set(integration);
    this.saveIntegration(integration);
    return integration;
  }

  async connectProvider(provider: MusicProvider, userEmail: string): Promise<boolean> {
    // Simulation de connexion OAuth
    // Dans une vraie app, cela redirigerait vers l'API du provider
    
    const integration: MusicIntegration = {
      id: Date.now().toString(),
      provider,
      isConnected: true,
      userEmail,
      config: {
        accessToken: 'mock_token_' + Date.now(),
        refreshToken: 'mock_refresh_' + Date.now(),
        expiresAt: new Date(Date.now() + 3600 * 1000)
      },
      features: {
        playback: true,
        playlists: true,
        recommendations: true
      }
    };

    this.musicIntegrationSignal.set(integration);
    this.saveIntegration(integration);
    return true;
  }

  disconnect(): void {
    this.musicIntegrationSignal.set(null);
    localStorage.removeItem('musicIntegration');
  }

  getCurrentProvider(): MusicProvider {
    return this.musicIntegrationSignal()?.provider || 'none';
  }

  isConnected(): boolean {
    return this.musicIntegrationSignal()?.isConnected || false;
  }

  private saveIntegration(integration: MusicIntegration): void {
    localStorage.setItem('musicIntegration', JSON.stringify(integration));
  }

  private loadSavedIntegration(): void {
    const saved = localStorage.getItem('musicIntegration');
    if (saved) {
      try {
        const integration = JSON.parse(saved);
        this.musicIntegrationSignal.set(integration);
      } catch (e) {
        console.error('Erreur lors du chargement de l\'intégration musicale', e);
      }
    }
  }
}
