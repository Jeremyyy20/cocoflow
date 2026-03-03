export interface Notification {
  id: string;
  message: string;
  type: 'info' | 'warning' | 'deadline' | 'reminder';
  date: Date;
  userId: string;
  read: boolean;
}
