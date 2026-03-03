import { Injectable } from '@angular/core';
import { Notification } from './notification.model';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notifications: Notification[] = [
    {
      id: '1',
      message: 'Deadline approche pour le projet Alpha',
      type: 'deadline',
      date: new Date(),
      userId: 'user1',
      read: false
    },
    {
      id: '2',
      message: 'Nouvelle tâche assignée',
      type: 'info',
      date: new Date(),
      userId: 'user1',
      read: true
    }
  ];

  getAll(): Notification[] {
    return this.notifications;
  }

  getByUser(userId: string): Notification[] {
    return this.notifications.filter(n => n.userId === userId);
  }

  create(notification: Notification): void {
    this.notifications.push(notification);
  }

  markAsRead(id: string): void {
    const notif = this.notifications.find(n => n.id === id);
    if (notif) notif.read = true;
  }
}
