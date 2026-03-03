import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TaskService } from '../services/task';
import { ThemeSelectorComponent } from './theme-selector.component';

@Component({
  selector: 'app-header',
  imports: [CommonModule, RouterModule, ThemeSelectorComponent],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  constructor(private taskService: TaskService) {}
}
