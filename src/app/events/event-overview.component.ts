import { EventService } from './event.service';
import { Event } from './event.model';

export class EventOverviewComponent {
  events: Event[] = [];
  constructor(private eventService: EventService) {
    this.events = eventService.getAll();
  }
}
