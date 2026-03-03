import { Injectable } from '@angular/core';
import { MeetingNote } from './meeting-note.model';

@Injectable({
  providedIn: 'root'
})
export class MeetingNoteService {
  private notes: MeetingNote[] = [
    {
      id: '1',
      title: 'Réunion Q1 2026',
      content: 'Discussion sur les objectifs du trimestre...',
      date: new Date('2026-03-01'),
      participants: ['user1', 'user2', 'user3'],
      summary: 'Objectifs définis pour Q1, budget validé'
    },
    {
      id: '2',
      title: 'Sprint Planning',
      content: 'Planification du sprint 5...',
      date: new Date('2026-03-03'),
      participants: ['user1', 'user2'],
      summary: 'Sprint 5 planifié avec 8 user stories'
    }
  ];

  getAll(): MeetingNote[] {
    return this.notes;
  }

  create(note: MeetingNote): void {
    this.notes.push(note);
  }

  update(id: string, updated: Partial<MeetingNote>): void {
    const idx = this.notes.findIndex(n => n.id === id);
    if (idx !== -1) {
      this.notes[idx] = { ...this.notes[idx], ...updated };
    }
  }

  delete(id: string): void {
    this.notes = this.notes.filter(n => n.id !== id);
  }
}
