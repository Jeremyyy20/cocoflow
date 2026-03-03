import { Injectable, inject } from '@angular/core';
import { Folder, FolderStats } from './folder.model';
import { TaskService } from '../services/task';
import { NoteService } from '../notes/note.service';
import { EventService } from '../events/event.service';
import { MeetingNoteService } from '../meeting-notes/meeting-note.service';

@Injectable({
  providedIn: 'root'
})
export class FolderService {
  private taskService = inject(TaskService);
  private noteService = inject(NoteService);
  private eventService = inject(EventService);
  private meetingNoteService = inject(MeetingNoteService);

  private folders: Folder[] = [
    {
      id: '1',
      name: 'Projet Alpha',
      description: 'Développement de la nouvelle fonctionnalité',
      tasks: [],
      members: ['user1', 'user2'],
      budget: 10000,
      color: '#8b5cf6',
      icon: '🚀',
      createdAt: new Date('2026-01-01')
    },
    {
      id: '2',
      name: 'Marketing Q1',
      description: 'Campagne marketing premier trimestre',
      tasks: [],
      members: ['user3', 'user4'],
      budget: 5000,
      color: '#ec4899',
      icon: '📢',
      createdAt: new Date('2026-01-15')
    }
  ];

  getAll(): Folder[] {
    return this.folders;
  }

  getById(id: string): Folder | undefined {
    return this.folders.find(f => f.id === id);
  }

  create(folder: Folder): void {
    folder.createdAt = new Date();
    folder.updatedAt = new Date();
    this.folders.push(folder);
  }

  update(id: string, updated: Partial<Folder>): void {
    const idx = this.folders.findIndex(f => f.id === id);
    if (idx !== -1) {
      this.folders[idx] = { 
        ...this.folders[idx], 
        ...updated,
        updatedAt: new Date()
      };
    }
  }

  delete(id: string): void {
    this.folders = this.folders.filter(f => f.id !== id);
  }

  // Nouvelles méthodes pour gérer les relations avec les autres entités
  getFolderStats(folderId: string): FolderStats {
    const tasks = this.taskService.tasks().filter(t => t.folderId === folderId);
    const notes = this.noteService.getAll().filter(n => n.folderId === folderId);
    const events = this.eventService.getAll().filter(e => e.folderId === folderId);
    const meetingNotes = this.meetingNoteService.getAll().filter(m => m.folderId === folderId);

    const now = new Date();
    const completedTasks = tasks.filter(t => t.completed).length;
    const upcomingEvents = events.filter(e => new Date(e.start) > now).length;

    return {
      taskCount: tasks.length,
      eventCount: events.length,
      noteCount: notes.length,
      meetingNoteCount: meetingNotes.length,
      completedTasks,
      upcomingEvents
    };
  }

  // Assigner une tâche à un dossier
  assignTaskToFolder(taskId: number, folderId: string): void {
    this.taskService.updateTask(taskId, { folderId });
  }

  // Retirer une tâche d'un dossier
  removeTaskFromFolder(taskId: number): void {
    this.taskService.updateTask(taskId, { folderId: undefined });
  }
}
