import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RecurringTaskService } from './recurring-task.service';
import { RecurringTask } from './recurring-task.model';

@Component({
  selector: 'app-recurring-task-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './recurring-task-list.component.html',
  styleUrls: ['./recurring-task-list.component.css']
})
export class RecurringTaskListComponent {
  tasks: RecurringTask[] = [];
  showAddForm = false;
  newTask: any = {
    title: '',
    description: '',
    frequency: 'weekly'
  };

  constructor(private recurringTaskService: RecurringTaskService) {
    this.tasks = recurringTaskService.getAll();
  }

  addTask() {
    if (this.newTask.title) {
      const task: RecurringTask = {
        id: Date.now().toString(),
        title: this.newTask.title,
        description: this.newTask.description || undefined,
        frequency: this.newTask.frequency,
        nextDue: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        assignedTo: 'user1'
      };
      this.recurringTaskService.create(task);
      this.tasks = this.recurringTaskService.getAll();
      this.newTask = { title: '', description: '', frequency: 'weekly' };
      this.showAddForm = false;
    }
  }

  deleteTask(id: string) {
    this.recurringTaskService.delete(id);
    this.tasks = this.recurringTaskService.getAll();
  }
}
