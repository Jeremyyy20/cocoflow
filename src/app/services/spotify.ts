import { Injectable, signal } from '@angular/core';

export interface Track {
  name: string;
  artist: string;
  duration: string;
}

@Injectable({
  providedIn: 'root'
})
export class SpotifyService {
  private playingSignal = signal(false);
  private currentTrackSignal = signal<Track>({
    name: 'Lofi Bollywood Masti',
    artist: 'Pro Chill',
    duration: '02:45'
  });

  playing = this.playingSignal.asReadonly();
  currentTrack = this.currentTrackSignal.asReadonly();

  playlist: Track[] = [
    { name: 'Brooklynne X Phr Khh', artist: 'Artist 1', duration: '02:45' },
    { name: 'Teri Mitte - Lofi Flip', artist: 'Artist 2', duration: '04:02' },
    { name: 'Pyaar Ka Sugar', artist: 'Artist 3', duration: '03:24' },
    { name: 'Seelo - Lofi Flip', artist: 'Artist 4', duration: '03:36' },
  ];

  togglePlay() {
    this.playingSignal.update(playing => !playing);
  }

  playTrack(track: Track) {
    this.currentTrackSignal.set(track);
    this.playingSignal.set(true);
  }
}
