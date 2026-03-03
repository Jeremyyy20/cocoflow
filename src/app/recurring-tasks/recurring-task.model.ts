export interface RecurringTask {
  id: string;
  title: string;
  description?: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  nextDue: Date;
  assignedTo: string;
  folderId?: string;
}
