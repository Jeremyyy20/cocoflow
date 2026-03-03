import { Component, computed, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AnalyticsService, WeeklyStats, ProgressData, Insight } from '../services/analytics';
import { GamificationService, PlayerStats, Challenge } from '../services/gamification';
import { NotificationService, Notification, SmartSuggestion } from '../services/notification';
import { IntegrationService } from '../services/integration';
import { TaskService, TaskWithScore, Task } from '../services/task';
import { EventService } from '../events/event.service';
import { FolderService } from '../folders/folder.service';

import { EventListComponent } from '../events/event-list.component';
import { FolderListComponent } from '../folders/folder-list.component';
import { FolderDetailComponent } from '../folders/folder-detail.component';
import { NotificationListComponent } from '../notifications/notification-list.component';
import { RecurringTaskListComponent } from '../recurring-tasks/recurring-task-list.component';
import { IntegrationListComponent } from '../integrations/integration-list.component';
import { NoteEditorComponent } from '../notes/note-editor.component';
import { AIChatComponent } from '../ai/ai-chat.component';
import { BudgetWidgetComponent } from '../budget/budget-widget.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    EventListComponent,
    FolderListComponent,
    FolderDetailComponent,
    NotificationListComponent,
    RecurringTaskListComponent,
    IntegrationListComponent,
    NoteEditorComponent,
    AIChatComponent,
    BudgetWidgetComponent
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class DashboardComponent {
  // Accès direct aux computed signals
  get weeklyStats() { return this.analyticsService.getWeeklyStats; }
  get goalsProgress() { return this.analyticsService.getGoalsProgress; }
  get insights() { return this.analyticsService.getInsights; }
  get notifications() { return this.notificationService.notifications; }
  get unreadNotifications() { return this.notificationService.unreadCount; }
  get smartSuggestions() { return this.notificationService.getSmartSuggestions; }
  get prioritizedTasks() { return this.taskService.getTasksWithPriorityScore; }
  get recommendedTasks() { return this.taskService.getRecommendedTasksForToday; }

  // Transform Eisenhower matrix to array for template iteration
  eisenhowerQuadrants = computed(() => {
    const matrix = this.taskService.getEisenhowerMatrix();
    return [
      { label: 'Urgent & Important', tasks: matrix.urgentImportant, color: '#ef4444' },
      { label: 'Important, pas urgent', tasks: matrix.notUrgentImportant, color: '#f59e0b' },
      { label: 'Urgent, pas important', tasks: matrix.urgentNotImportant, color: '#3b82f6' },
      { label: 'Ni urgent ni important', tasks: matrix.notUrgentNotImportant, color: '#6b7280' }
    ];
  });

  // Tendance de complétion
  completionTrend = computed(() => 
    this.analyticsService.getCompletionTrend(7)
  );

  // Vue sélectionnée
  selectedView: 'overview' | 'analytics' | 'folders' | 'integrations' | 'notifications' | 'notes' | 'ai-chat' = 'overview';
  
  // Math pour les templates
  Math = Math;

  // Drag & Drop
  draggedElement: any = null;

  constructor(
    public analyticsService: AnalyticsService,
    public gamificationService: GamificationService,
    public notificationService: NotificationService,
    public integrationService: IntegrationService,
    public taskService: TaskService,
    public eventService: EventService,
    public folderService: FolderService
  ) {}

  // Computed stats for non-gaming metrics
  upcomingEventsCount = computed(() => {
    const events = this.eventService.getAll();
    const now = new Date();
    const weekFromNow = new Date();
    weekFromNow.setDate(now.getDate() + 7);
    
    return events.filter(event => {
      const eventDate = new Date(event.start);
      return eventDate >= now && eventDate <= weekFromNow;
    }).length;
  });

  activeFoldersCount = computed(() => {
    return this.folderService.getAll().length;
  });

  // Navigation
  selectView(view: 'overview' | 'analytics' | 'folders' | 'integrations' | 'notifications' | 'notes' | 'ai-chat') {
    this.selectedView = view;
  }

  // Drag & Drop methods
  onDragStart(event: DragEvent, element: HTMLElement) {
    this.draggedElement = element;
    element.style.opacity = '0.4';
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
    }
  }

  onDragEnd(event: DragEvent, element: HTMLElement) {
    element.style.opacity = '1';
    this.draggedElement = null;
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
  }

  onDrop(event: DragEvent, targetElement: HTMLElement) {
    event.preventDefault();
    if (this.draggedElement && this.draggedElement !== targetElement) {
      const container = targetElement.parentElement;
      if (container && this.draggedElement.parentElement === container) {
        const draggedIndex = Array.from(container.children).indexOf(this.draggedElement);
        const targetIndex = Array.from(container.children).indexOf(targetElement);
        
        if (draggedIndex < targetIndex) {
          container.insertBefore(this.draggedElement, targetElement.nextSibling);
        } else {
          container.insertBefore(this.draggedElement, targetElement);
        }
      }
    }
  }

  // Actions Gamification
  onTaskCompleted(taskId: number) {
    const task = this.taskService.tasks().find(t => t.id === taskId);
    if (task) {
      this.taskService.toggleTask(taskId);
      this.notificationService.createAchievementNotification(
        '✅ Tâche complétée',
        `${task.name} a été marquée comme terminée`
      );
    }
  }

  // Actions Notifications
  markNotificationAsRead(notificationId: string) {
    this.notificationService.markAsRead(notificationId);
  }

  markAllNotificationsAsRead() {
    this.notificationService.markAllAsRead();
  }

  deleteNotification(notificationId: string) {
    this.notificationService.deleteNotification(notificationId);
  }

  // Actions Intégrations
  exportTasks(format: 'json' | 'csv' | 'ical') {
    this.integrationService.exportTasks(format);
  }

  async copyToClipboard() {
    const success = await this.integrationService.copyToClipboard('markdown');
    if (success) {
      alert('✅ Tâches copiées dans le presse-papier !');
    }
  }

  // Utilitaires
  getProgressBarColor(percentage: number): string {
    if (percentage >= 80) return '#10b981'; // Vert
    if (percentage >= 50) return '#f59e0b'; // Orange
    return '#ef4444'; // Rouge
  }

  formatDate(isoDate: string): string {
    return new Date(isoDate).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getChallengePercentage(challenge: any): number {
    return Math.min((challenge.progress / challenge.target) * 100, 100);
  }

  // Auto-priorisation
  autoPrioritizeTasks() {
    this.taskService.autoPrioritizeTasks();
    alert('✅ Tâches priorisées automatiquement selon urgence et importance !');
  }
}
