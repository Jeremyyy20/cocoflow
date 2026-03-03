import { Injectable } from '@angular/core';
import { Event } from './event.model';

@Injectable({
  providedIn: 'root'
})
export class EventService {
  private events: Event[] = [
    {
      id: '1',
      title: 'Réunion d\'équipe',
      description: 'Réunion hebdomadaire',
      start: new Date('2026-03-05T10:00:00'),
      end: new Date('2026-03-05T11:00:00'),
      location: 'Salle de conférence',
      createdBy: 'user1'
    },
    {
      id: '2',
      title: 'Présentation client',
      description: 'Demo du nouveau produit',
      start: new Date('2026-03-07T14:00:00'),
      end: new Date('2026-03-07T16:00:00'),
      location: 'Zoom',
      createdBy: 'user1'
    }
  ];

  getAll(): Event[] {
    return this.events;
  }

  getById(id: string): Event | undefined {
    return this.events.find(e => e.id === id);
  }

  create(event: Event): void {
    this.events.push(event);
  }

  update(id: string, updated: Partial<Event>): void {
    const idx = this.events.findIndex(e => e.id === id);
    if (idx !== -1) {
      this.events[idx] = { ...this.events[idx], ...updated };
    }
  }

  delete(id: string): void {
    this.events = this.events.filter(e => e.id !== id);
  }
}
