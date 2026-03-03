import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MusicIntegrationService } from './music-integration.service';
import { MusicProvider } from './music-integration.model';

@Component({
  selector: 'app-music-integration',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="music-integration-container">
      <div class="header">
        <h2 class="title">🎵 Intégration Musicale</h2>
        <p class="subtitle">Connecte ton service de streaming préféré pour une meilleure expérience d'étude</p>
      </div>

      @if (!musicService.isConnected()) {
        <!-- Sélection du provider -->
        <div class="provider-grid">
          <div 
            (click)="selectProvider('spotify')"
            [class]="selectedProvider() === 'spotify' 
              ? 'provider-card selected spotify' 
              : 'provider-card spotify'">
            <div class="provider-icon">{{ providers.spotify.icon }}</div>
            <h3 class="provider-name">{{ providers.spotify.name }}</h3>
            <p class="provider-desc">{{ providers.spotify.description }}</p>
            <ul class="feature-list">
              @for (feature of providers.spotify.features; track feature) {
                <li>✓ {{ feature }}</li>
              }
            </ul>
            @if (selectedProvider() === 'spotify') {
              <button (click)="connect($event)" class="connect-btn spotify-btn">
                Connecter Spotify
              </button>
            }
          </div>

          <div 
            (click)="selectProvider('deezer')"
            [class]="selectedProvider() === 'deezer' 
              ? 'provider-card selected deezer' 
              : 'provider-card deezer'">
            <div class="provider-icon">{{ providers.deezer.icon }}</div>
            <h3 class="provider-name">{{ providers.deezer.name }}</h3>
            <p class="provider-desc">{{ providers.deezer.description }}</p>
            <ul class="feature-list">
              @for (feature of providers.deezer.features; track feature) {
                <li>✓ {{ feature }}</li>
              }
            </ul>
            @if (selectedProvider() === 'deezer') {
              <button (click)="connect($event)" class="connect-btn deezer-btn">
                Connecter Deezer
              </button>
            }
          </div>
        </div>

        @if (selectedProvider() && selectedProvider() !== 'none') {
          <div class="connection-form">
            <input 
              [(ngModel)]="userEmail" 
              type="email" 
              placeholder="Ton email étudiant"
              class="email-input">
          </div>
        }
      } @else {
        <!-- Provider connecté -->
        <div class="connected-state">
          <div class="connected-card" [style.border-color]="getCurrentProviderColor()">
            <div class="flex items-center justify-between mb-4">
              <div class="flex items-center gap-3">
                <div class="text-4xl">{{ getCurrentProviderIcon() }}</div>
                <div>
                  <h3 class="text-xl font-bold text-white">{{ getCurrentProviderName() }}</h3>
                  <p class="text-sm text-gray-400">{{ musicService.musicIntegration()?.userEmail }}</p>
                </div>
              </div>
              <div class="status-badge">
                <span class="status-dot"></span>
                Connecté
              </div>
            </div>

            <div class="features-grid">
              <div class="feature-item">
                <span class="feature-icon">🎵</span>
                <span class="feature-text">Lecture activée</span>
              </div>
              <div class="feature-item">
                <span class="feature-icon">📝</span>
                <span class="feature-text">Playlists synchronisées</span>
              </div>
              <div class="feature-item">
                <span class="feature-icon">🎯</span>
                <span class="feature-text">Recommandations</span>
              </div>
            </div>

            <div class="mt-4 flex gap-3">
              <button (click)="disconnect()" class="disconnect-btn">
                🔌 Déconnecter
              </button>
              <button class="settings-btn">
                ⚙️ Paramètres
              </button>
            </div>
          </div>

          <!-- Mini player (optionnel) -->
          <div class="mini-player">
            <div class="flex items-center gap-3">
              <div class="album-art">🎵</div>
              <div class="flex-1">
                <div class="song-title">Musique de concentration</div>
                <div class="artist-name">Playlist Focus</div>
              </div>
              <div class="player-controls">
                <button class="control-btn">⏮️</button>
                <button class="control-btn play-btn">⏸️</button>
                <button class="control-btn">⏭️</button>
              </div>
            </div>
          </div>
        </div>
      }

      <div class="info-banner">
        <span class="text-lg">💡</span>
        <p class="text-sm text-gray-300">
          L'intégration musicale t'aide à rester concentré pendant tes sessions d'étude avec ta musique préférée.
        </p>
      </div>
    </div>
  `,
  styles: [`
    .music-integration-container {
      padding: 24px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .header {
      margin-bottom: 32px;
      text-align: center;
    }

    .title {
      font-size: 2rem;
      font-weight: 700;
      color: white;
      margin-bottom: 8px;
    }

    .subtitle {
      color: #9ca3af;
      font-size: 1rem;
    }

    .provider-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 24px;
      margin-bottom: 24px;
    }

    .provider-card {
      background: rgba(31, 41, 55, 0.6);
      border: 2px solid rgba(107, 114, 128, 0.3);
      border-radius: 16px;
      padding: 24px;
      cursor: pointer;
      transition: all 0.3s ease;
      position: relative;
    }

    .provider-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
    }

    .provider-card.selected {
      border-width: 3px;
    }

    .provider-card.spotify.selected {
      border-color: #1DB954;
      background: rgba(29, 185, 84, 0.1);
    }

    .provider-card.deezer.selected {
      border-color: #FF0092;
      background: rgba(255, 0, 146, 0.1);
    }

    .provider-icon {
      font-size: 3rem;
      margin-bottom: 16px;
    }

    .provider-name {
      font-size: 1.5rem;
      font-weight: 700;
      color: white;
      margin-bottom: 12px;
    }

    .provider-desc {
      color: #9ca3af;
      font-size: 0.875rem;
      margin-bottom: 16px;
      line-height: 1.5;
    }

    .feature-list {
      list-style: none;
      padding: 0;
      margin-bottom: 20px;
    }

    .feature-list li {
      color: #d1d5db;
      font-size: 0.875rem;
      margin-bottom: 8px;
      padding-left: 8px;
    }

    .connect-btn {
      width: 100%;
      padding: 12px 24px;
      border: none;
      border-radius: 10px;
      font-weight: 600;
      color: white;
      cursor: pointer;
      transition: all 0.3s ease;
      margin-top: 12px;
    }

    .spotify-btn {
      background: #1DB954;
    }

    .spotify-btn:hover {
      background: #1ed760;
      transform: scale(1.05);
    }

    .deezer-btn {
      background: #FF0092;
    }

    .deezer-btn:hover {
      background: #ff1a9e;
      transform: scale(1.05);
    }

    .connection-form {
      background: rgba(31, 41, 55, 0.6);
      border: 1px solid rgba(139, 92, 246, 0.3);
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 24px;
    }

    .email-input {
      width: 100%;
      padding: 12px 16px;
      background: rgba(17, 24, 39, 0.8);
      border: 1px solid rgba(139, 92, 246, 0.4);
      border-radius: 8px;
      color: white;
      font-size: 1rem;
    }

    .email-input:focus {
      outline: none;
      border-color: #8b5cf6;
      box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.2);
    }

    .connected-state {
      margin-bottom: 24px;
    }

    .connected-card {
      background: rgba(31, 41, 55, 0.8);
      border: 2px solid;
      border-radius: 16px;
      padding: 24px;
      margin-bottom: 16px;
    }

    .status-badge {
      display: flex;
      align-items: center;
      gap: 8px;
      background: rgba(16, 185, 129, 0.2);
      color: #10b981;
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 0.875rem;
      font-weight: 600;
    }

    .status-dot {
      width: 8px;
      height: 8px;
      background: #10b981;
      border-radius: 50%;
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }

    .features-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 12px;
      margin-top: 16px;
    }

    .feature-item {
      display: flex;
      align-items: center;
      gap: 8px;
      background: rgba(139, 92, 246, 0.1);
      padding: 10px 14px;
      border-radius: 8px;
      border: 1px solid rgba(139, 92, 246, 0.2);
    }

    .feature-icon {
      font-size: 1.25rem;
    }

    .feature-text {
      color: #e5e7eb;
      font-size: 0.875rem;
    }

    .disconnect-btn {
      padding: 10px 20px;
      background: rgba(239, 68, 68, 0.2);
      border: 1px solid rgba(239, 68, 68, 0.4);
      border-radius: 8px;
      color: #f87171;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .disconnect-btn:hover {
      background: rgba(239, 68, 68, 0.3);
      border-color: rgba(239, 68, 68, 0.6);
    }

    .settings-btn {
      padding: 10px 20px;
      background: rgba(139, 92, 246, 0.2);
      border: 1px solid rgba(139, 92, 246, 0.4);
      border-radius: 8px;
      color: #a78bfa;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .settings-btn:hover {
      background: rgba(139, 92, 246, 0.3);
      border-color: rgba(139, 92, 246, 0.6);
    }

    .mini-player {
      background: linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(236, 72, 153, 0.2) 100%);
      border: 1px solid rgba(139, 92, 246, 0.3);
      border-radius: 12px;
      padding: 16px;
    }

    .album-art {
      width: 48px;
      height: 48px;
      background: rgba(139, 92, 246, 0.3);
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
    }

    .song-title {
      color: white;
      font-weight: 600;
      font-size: 0.875rem;
    }

    .artist-name {
      color: #9ca3af;
      font-size: 0.75rem;
    }

    .player-controls {
      display: flex;
      gap: 8px;
    }

    .control-btn {
      width: 32px;
      height: 32px;
      background: rgba(139, 92, 246, 0.2);
      border: none;
      border-radius: 50%;
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .control-btn:hover {
      background: rgba(139, 92, 246, 0.4);
      transform: scale(1.1);
    }

    .play-btn {
      background: linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%);
    }

    .info-banner {
      background: rgba(59, 130, 246, 0.1);
      border: 1px solid rgba(59, 130, 246, 0.3);
      border-radius: 12px;
      padding: 16px;
      display: flex;
      gap: 12px;
      align-items: center;
    }
  `]
})
export class MusicIntegrationComponent {
  selectedProvider = signal<MusicProvider>('none');
  userEmail = '';

  constructor(public musicService: MusicIntegrationService) {
    const current = this.musicService.getCurrentProvider();
    if (current !== 'none') {
      this.selectedProvider.set(current);
    }
  }

  get providers() {
    return this.musicService.providers;
  }

  selectProvider(provider: MusicProvider) {
    this.selectedProvider.set(provider);
  }

  async connect(event: Event) {
    event.stopPropagation();
    
    if (!this.userEmail) {
      alert('Veuillez entrer votre email étudiant');
      return;
    }

    const provider = this.selectedProvider();
    if (provider === 'none') return;

    const success = await this.musicService.connectProvider(provider, this.userEmail);
    
    if (success) {
      alert(`✅ Connexion à ${this.musicService.providers[provider].name} réussie !`);
    }
  }

  disconnect() {
    if (confirm('Êtes-vous sûr de vouloir déconnecter votre service musical ?')) {
      this.musicService.disconnect();
      this.selectedProvider.set('none');
      this.userEmail = '';
    }
  }

  getCurrentProviderIcon(): string {
    const provider = this.musicService.getCurrentProvider();
    return this.musicService.providers[provider].icon;
  }

  getCurrentProviderName(): string {
    const provider = this.musicService.getCurrentProvider();
    return this.musicService.providers[provider].name;
  }

  getCurrentProviderColor(): string {
    const provider = this.musicService.getCurrentProvider();
    return this.musicService.providers[provider].color;
  }
}
