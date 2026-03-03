import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FolderService } from './folder.service';
import { Folder, FolderStats } from './folder.model';
import { TaskService, Task } from '../services/task';

@Component({
  selector: 'app-folder-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="folder-detail-container">
      @if (selectedFolder()) {
        <div class="folder-header" [style.border-color]="selectedFolder()!.color">
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-3">
              <span class="text-5xl">{{ selectedFolder()!.icon }}</span>
              <div>
                <h1 class="text-3xl font-bold text-white">{{ selectedFolder()!.name }}</h1>
                <p class="text-gray-400">{{ selectedFolder()!.description }}</p>
              </div>
            </div>
            <button (click)="selectedFolder.set(null)" class="close-btn">
              ✕
            </button>
          </div>

          <!-- Statistiques du dossier -->
          @if (folderStats()) {
            <div class="stats-grid">
              <div class="stat-card">
                <div class="stat-icon">✅</div>
                <div class="stat-value">{{ folderStats()!.taskCount }}</div>
                <div class="stat-label">Tâches totales</div>
              </div>
              <div class="stat-card">
                <div class="stat-icon">🎯</div>
                <div class="stat-value">{{ folderStats()!.completedTasks }}</div>
                <div class="stat-label">Complétées</div>
              </div>
              <div class="stat-card">
                <div class="stat-icon">📅</div>
                <div class="stat-value">{{ folderStats()!.eventCount }}</div>
                <div class="stat-label">Événements</div>
              </div>
              <div class="stat-card">
                <div class="stat-icon">📝</div>
                <div class="stat-value">{{ folderStats()!.noteCount }}</div>
                <div class="stat-label">Notes</div>
              </div>
            </div>
          }
        </div>

        <!-- Section Tâches -->
        <div class="section">
          <h2 class="section-title">📋 Tâches liées à ce dossier</h2>
          
          <div class="folder-tasks-list">
            @for (task of getFolderTasks(); track task.id) {
              <div class="task-item">
                <input 
                  type="checkbox" 
                  [checked]="task.completed"
                  (change)="taskService.toggleTask(task.id)"
                  class="task-checkbox">
                <div class="flex-1">
                  <div class="task-name" [class.completed]="task.completed">
                    {{ task.name }}
                  </div>
                  <div class="task-meta">
                    📅 {{ task.date }} {{ task.time ? '⏰ ' + task.time : '' }}
                    @if (task.priority) {
                      <span class="priority-badge" [class]="'priority-' + task.priority.toLowerCase()">
                        {{ task.priority }}
                      </span>
                    }
                  </div>
                </div>
                <button (click)="removeTaskFromFolder(task.id)" class="remove-btn">
                  🗑️
                </button>
              </div>
            } @empty {
              <div class="empty-state">
                <span class="text-5xl mb-3">📭</span>
                <p class="text-gray-400">Aucune tâche liée à ce dossier</p>
              </div>
            }
          </div>

          <!-- Ajouter des tâches existantes -->
          <div class="add-task-section">
            <h3 class="text-lg font-semibold text-white mb-3">➕ Assigner une tâche existante</h3>
            <div class="available-tasks">
              @for (task of getUnassignedTasks(); track task.id) {
                <div class="available-task-item">
                  <div class="flex-1">
                    <div class="text-white font-medium">{{ task.name }}</div>
                    <div class="text-xs text-gray-400">{{ task.date }}</div>
                  </div>
                  <button 
                    (click)="assignTaskToFolder(task.id)" 
                    class="assign-btn">
                    ➕ Ajouter
                  </button>
                </div>
              } @empty {
                <p class="text-sm text-gray-500">Toutes les tâches sont assignées</p>
              }
            </div>
          </div>
        </div>

        <!-- Membres du dossier -->
        <div class="section">
          <h2 class="section-title">👥 Membres</h2>
          <div class="members-list">
            @for (member of selectedFolder()!.members; track member) {
              <div class="member-badge">
                <span class="member-avatar">{{ member[0].toUpperCase() }}</span>
                <span class="member-name">{{ member }}</span>
              </div>
            }
          </div>
        </div>

      } @else {
        <!-- Liste des dossiers -->
        <div class="folders-list-container">
          <div class="header mb-6">
            <h2 class="text-2xl font-bold text-white mb-2">📁 Mes Dossiers</h2>
            <p class="text-gray-400">Organise tes tâches, événements et notes par dossier</p>
          </div>

          <div class="folders-grid">
            @for (folder of folders; track folder.id) {
              <div 
                class="folder-card" 
                [style.border-color]="folder.color"
                (click)="selectFolder(folder)">
                <div class="folder-icon">{{ folder.icon }}</div>
                <h3 class="folder-name">{{ folder.name }}</h3>
                <p class="folder-desc">{{ folder.description }}</p>
                
                @if (getFolderStatsForCard(folder.id); as stats) {
                  <div class="folder-stats">
                    <span class="folder-stat">📋 {{ stats.taskCount }}</span>
                    <span class="folder-stat">📅 {{ stats.eventCount }}</span>
                    <span class="folder-stat">📝 {{ stats.noteCount }}</span>
                  </div>
                }

                <div class="folder-progress">
                  @if (getFolderProgress(folder.id); as progress) {
                    <div class="progress-bar">
                      <div 
                        class="progress-fill" 
                        [style.width.%]="progress"
                        [style.background-color]="folder.color">
                      </div>
                    </div>
                    <span class="progress-text">{{ progress }}% complété</span>
                  }
                </div>
              </div>
            }
          </div>

          <button (click)="createNewFolder()" class="create-folder-btn">
            ➕ Créer un nouveau dossier
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    .folder-detail-container {
      padding: 24px;
      max-width: 1400px;
      margin: 0 auto;
    }

    .folder-header {
      background: rgba(31, 41, 55, 0.8);
      border: 2px solid;
      border-radius: 16px;
      padding: 24px;
      margin-bottom: 24px;
    }

    .close-btn {
      width: 40px;
      height: 40px;
      background: rgba(239, 68, 68, 0.2);
      border: 1px solid rgba(239, 68, 68, 0.4);
      border-radius: 10px;
      color: #f87171;
      font-size: 1.5rem;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .close-btn:hover {
      background: rgba(239, 68, 68, 0.3);
      transform: scale(1.1);
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 16px;
      margin-top: 20px;
    }

    .stat-card {
      background: rgba(17, 24, 39, 0.6);
      border: 1px solid rgba(139, 92, 246, 0.2);
      border-radius: 12px;
      padding: 16px;
      text-align: center;
    }

    .stat-icon {
      font-size: 2rem;
      margin-bottom: 8px;
    }

    .stat-value {
      font-size: 2rem;
      font-weight: 700;
      color: white;
      margin-bottom: 4px;
    }

    .stat-label {
      font-size: 0.875rem;
      color: #9ca3af;
    }

    .section {
      background: rgba(31, 41, 55, 0.6);
      border: 1px solid rgba(107, 114, 128, 0.3);
      border-radius: 16px;
      padding: 24px;
      margin-bottom: 24px;
    }

    .section-title {
      font-size: 1.5rem;
      font-weight: 700;
      color: white;
      margin-bottom: 16px;
    }

    .folder-tasks-list {
      space-y: 12px;
    }

    .task-item {
      display: flex;
      align-items: center;
      gap: 12px;
      background: rgba(17, 24, 39, 0.6);
      border: 1px solid rgba(139, 92, 246, 0.2);
      border-radius: 10px;
      padding: 12px;
      margin-bottom: 12px;
      transition: all 0.3s ease;
    }

    .task-item:hover {
      background: rgba(17, 24, 39, 0.8);
      border-color: rgba(139, 92, 246, 0.4);
    }

    .task-checkbox {
      width: 20px;
      height: 20px;
      cursor: pointer;
    }

    .task-name {
      color: white;
      font-weight: 600;
      margin-bottom: 4px;
    }

    .task-name.completed {
      text-decoration: line-through;
      opacity: 0.6;
    }

    .task-meta {
      font-size: 0.875rem;
      color: #9ca3af;
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .priority-badge {
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .priority-high {
      background: rgba(239, 68, 68, 0.2);
      color: #f87171;
    }

    .priority-medium {
      background: rgba(251, 191, 36, 0.2);
      color: #fbbf24;
    }

    .priority-low {
      background: rgba(34, 197, 94, 0.2);
      color: #4ade80;
    }

    .remove-btn {
      padding: 6px 10px;
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.3);
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .remove-btn:hover {
      background: rgba(239, 68, 68, 0.2);
      border-color: rgba(239, 68, 68, 0.5);
    }

    .add-task-section {
      margin-top: 24px;
      padding-top: 24px;
      border-top: 1px solid rgba(107, 114, 128, 0.3);
    }

    .available-tasks {
      max-height: 300px;
      overflow-y: auto;
    }

    .available-task-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px;
      background: rgba(17, 24, 39, 0.4);
      border: 1px solid rgba(107, 114, 128, 0.2);
      border-radius: 8px;
      margin-bottom: 8px;
    }

    .assign-btn {
      padding: 6px 12px;
      background: linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%);
      border: none;
      border-radius: 6px;
      color: white;
      font-weight: 600;
      font-size: 0.875rem;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .assign-btn:hover {
      transform: scale(1.05);
      box-shadow: 0 4px 12px rgba(139, 92, 246, 0.4);
    }

    .members-list {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }

    .member-badge {
      display: flex;
      align-items: center;
      gap: 8px;
      background: rgba(139, 92, 246, 0.2);
      border: 1px solid rgba(139, 92, 246, 0.4);
      border-radius: 20px;
      padding: 8px 14px;
    }

    .member-avatar {
      width: 32px;
      height: 32px;
      background: linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 700;
    }

    .member-name {
      color: white;
      font-weight: 600;
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 48px;
      text-align: center;
    }

    .folders-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 24px;
      margin-bottom: 24px;
    }

    .folder-card {
      background: rgba(31, 41, 55, 0.8);
      border: 2px solid;
      border-radius: 16px;
      padding: 24px;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .folder-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
    }

    .folder-icon {
      font-size: 3rem;
      margin-bottom: 12px;
    }

    .folder-name {
      font-size: 1.5rem;
      font-weight: 700;
      color: white;
      margin-bottom: 8px;
    }

    .folder-desc {
      color: #9ca3af;
      font-size: 0.875rem;
      margin-bottom: 16px;
    }

    .folder-stats {
      display: flex;
      gap: 12px;
      margin-bottom: 12px;
    }

    .folder-stat {
      font-size: 0.875rem;
      color: #d1d5db;
    }

    .folder-progress {
      margin-top: 12px;
    }

    .progress-bar {
      height: 6px;
      background: rgba(17, 24, 39, 0.8);
      border-radius: 3px;
      overflow: hidden;
      margin-bottom: 6px;
    }

    .progress-fill {
      height: 100%;
      transition: width 0.3s ease;
    }

    .progress-text {
      font-size: 0.75rem;
      color: #9ca3af;
    }

    .create-folder-btn {
      width: 100%;
      padding: 16px;
      background: linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(236, 72, 153, 0.2) 100%);
      border: 2px dashed rgba(139, 92, 246, 0.4);
      border-radius: 12px;
      color: white;
      font-weight: 600;
      font-size: 1rem;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .create-folder-btn:hover {
      background: linear-gradient(135deg, rgba(139, 92, 246, 0.3) 0%, rgba(236, 72, 153, 0.3) 100%);
      border-color: rgba(139, 92, 246, 0.6);
      transform: scale(1.02);
    }
  `]
})
export class FolderDetailComponent {
  selectedFolder = signal<Folder | null>(null);
  folderStats = signal<FolderStats | null>(null);
  folders: Folder[] = [];

  constructor(
    private folderService: FolderService,
    public taskService: TaskService
  ) {
    this.folders = this.folderService.getAll();
  }

  selectFolder(folder: Folder) {
    this.selectedFolder.set(folder);
    this.folderStats.set(this.folderService.getFolderStats(folder.id));
  }

  getFolderTasks(): Task[] {
    const folderId = this.selectedFolder()?.id;
    if (!folderId) return [];
    return this.taskService.tasks().filter(t => t.folderId === folderId);
  }

  getUnassignedTasks(): Task[] {
    return this.taskService.tasks().filter(t => !t.folderId);
  }

  assignTaskToFolder(taskId: number) {
    const folderId = this.selectedFolder()?.id;
    if (!folderId) return;
    
    this.folderService.assignTaskToFolder(taskId, folderId);
    this.folderStats.set(this.folderService.getFolderStats(folderId));
  }

  removeTaskFromFolder(taskId: number) {
    if (confirm('Retirer cette tâche du dossier ?')) {
      this.folderService.removeTaskFromFolder(taskId);
      const folderId = this.selectedFolder()?.id;
      if (folderId) {
        this.folderStats.set(this.folderService.getFolderStats(folderId));
      }
    }
  }

  getFolderStatsForCard(folderId: string): FolderStats {
    return this.folderService.getFolderStats(folderId);
  }

  getFolderProgress(folderId: string): number {
    const stats = this.folderService.getFolderStats(folderId);
    if (stats.taskCount === 0) return 0;
    return Math.round((stats.completedTasks / stats.taskCount) * 100);
  }

  createNewFolder() {
    const name = prompt('Nom du nouveau dossier:');
    if (!name) return;

    const description = prompt('Description (optionnelle):');
    const icon = prompt('Emoji pour le dossier (ex: 🚀, 📚, 💼):') || '📁';

    const colors = ['#8b5cf6', '#ec4899', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'];
    const color = colors[Math.floor(Math.random() * colors.length)];

    const folder: Folder = {
      id: Date.now().toString(),
      name,
      description: description || '',
      tasks: [],
      members: ['user1'], // L'utilisateur courant
      color,
      icon
    };

    this.folderService.create(folder);
    this.folders = this.folderService.getAll();
  }
}
