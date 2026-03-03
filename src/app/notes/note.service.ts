import { Injectable } from '@angular/core';
import { Note } from './note.model';

@Injectable({
  providedIn: 'root'
})
export class NoteService {
  private notes: Note[] = [
    {
      id: '1',
      title: 'Idées pour le projet',
      content: 'Liste des fonctionnalités à implémenter dans la prochaine version...',
      created: new Date('2026-03-01'),
      author: 'user1'
    },
    {
      id: '2',
      title: 'Notes de brainstorming',
      content: 'Session de brainstorming avec l\'équipe marketing sur la nouvelle campagne...',
      created: new Date('2026-03-02'),
      author: 'user1'
    }
  ];

  getAll(): Note[] {
    return this.notes;
  }

  getById(id: string): Note | undefined {
    return this.notes.find(n => n.id === id);
  }

  create(note: Note): void {
    this.notes.push(note);
  }

  update(id: string, updated: Partial<Note>): void {
    const idx = this.notes.findIndex(n => n.id === id);
    if (idx !== -1) {
      this.notes[idx] = { ...this.notes[idx], ...updated };
    }
  }

  delete(id: string): void {
    this.notes = this.notes.filter(n => n.id !== id);
  }
}
