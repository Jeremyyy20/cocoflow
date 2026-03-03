import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EventService } from './event.service';
import { Event } from './event.model';

@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './event-list.component.html',
  styleUrls: ['./event-list.component.css']
})
export class EventListComponent {
  events: Event[] = [];
  showAddForm = false;
  newEvent: any = {
    title: '',
    start: '',
    end: '',
    location: ''
  };

  constructor(private eventService: EventService) {
    this.events = eventService.getAll();
  }

  addEvent() {
    if (this.newEvent.title && this.newEvent.start && this.newEvent.end) {
      const event: Event = {
        id: Date.now().toString(),
        title: this.newEvent.title,
        start: new Date(this.newEvent.start),
        end: new Date(this.newEvent.end),
        location: this.newEvent.location || undefined,
        createdBy: 'user1'
      };
      this.eventService.create(event);
      this.events = this.eventService.getAll();
      this.newEvent = { title: '', start: '', end: '', location: '' };
      this.showAddForm = false;
    }
  }

  deleteEvent(id: string) {
    this.eventService.delete(id);
    this.events = this.eventService.getAll();
  }
}
