import { Injectable } from '@angular/core';
import { RecurringTask } from './recurring-task.model';

@Injectable({
  providedIn: 'root'
})
export class RecurringTaskService {
  private tasks: RecurringTask[] = [
    {
      id: '1',
      title: 'Revue hebdomadaire',
      description: 'Point d\'équipe chaque lundi',
      frequency: 'weekly',
      nextDue: new Date('2026-03-10'),
      assignedTo: 'user1'
    },
    {
      id: '2',
      title: 'Rapport mensuel',
      description: 'Rapport de performance',
      frequency: 'monthly',
      nextDue: new Date('2026-04-01'),
      assignedTo: 'user1'
    }
  ];

  getAll(): RecurringTask[] {
    return this.tasks;
  }

  create(task: RecurringTask): void {
    this.tasks.push(task);
  }

  update(id: string, updated: Partial<RecurringTask>): void {
    const idx = this.tasks.findIndex(t => t.id === id);
    if (idx !== -1) {
      this.tasks[idx] = { ...this.tasks[idx], ...updated };
    }
  }

  delete(id: string): void {
    this.tasks = this.tasks.filter(t => t.id !== id);
  }

  // Get recurring tasks that should appear on a specific date
  getTasksForDate(date: Date): RecurringTask[] {
    return this.tasks.filter(task => this.shouldShowOnDate(task, date));
  }

  private shouldShowOnDate(task: RecurringTask, date: Date): boolean {
    const taskDate = new Date(task.nextDue);
    const targetDate = new Date(date);
    
    // Reset time parts for comparison
    taskDate.setHours(0, 0, 0, 0);
    targetDate.setHours(0, 0, 0, 0);

    switch (task.frequency) {
      case 'daily':
        return targetDate >= taskDate;
      
      case 'weekly':
        // Show on the same day of week
        if (targetDate < taskDate) return false;
        const dayDiff = Math.floor((targetDate.getTime() - taskDate.getTime()) / (1000 * 60 * 60 * 24));
        return dayDiff % 7 === 0;
      
      case 'monthly':
        // Show on the same day of month
        if (targetDate < taskDate) return false;
        return targetDate.getDate() === taskDate.getDate();
      
      default:
        return false;
    }
  }
}
