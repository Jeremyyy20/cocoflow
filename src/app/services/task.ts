import { Injectable, signal, computed } from '@angular/core';

export interface Project {
  id: number;
  name: string;
  description: string;
  color: string;
  members: string[]; // Noms ou emails des membres
  createdAt: string;
}

export interface Task {
  id: number;
  name: string;
  category: string;
  projectId?: number; // ID du projet associé
  folderId?: string; // ID du dossier associé
  date: string; // Date de début (format ISO)
  endDate?: string; // Date de fin pour les tâches multi-jours (format ISO)
  time?: string; // Heure de début
  endTime?: string; // Heure de fin
  priority: 'High' | 'Medium' | 'Low' | '';
  completed: boolean;
  estimatedDuration?: number; // en minutes
  autoPriority?: number; // score calculé automatiquement
  isMultiDay?: boolean; // Indique si c'est une tâche sur plusieurs jours
}

export interface TaskWithScore extends Task {
  urgencyScore: number;
  importanceScore: number;
  totalScore: number;
}

export interface ProjectProgress {
  project: Project;
  totalTasks: number;
  completedTasks: number;
  progressPercentage: number;
  remainingTasks: number;
}

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private tasksSignal = signal<Task[]>([
    { id: 1, name: "Write blog post", category: "Work", date: "2026-01-25", time: "09:00", priority: "High", completed: false, projectId: 1 },
    { id: 2, name: "Write blog post", category: "Work", date: "2026-01-27", time: "10:00", priority: "High", completed: false, projectId: 1 },
    { id: 3, name: "Meet Carl", category: "Life", date: "2026-01-27", time: "14:00", priority: "", completed: false },
    { id: 4, name: "Edit Photo", category: "Work", date: "2026-01-25", time: "11:00", priority: "", completed: false, projectId: 1 },
    { id: 5, name: "Write blog post", category: "Work", date: "2026-01-28", time: "09:00", priority: "", completed: false },
    { id: 6, name: "Edit Website", category: "Work", date: "2026-02-12", time: "15:00", priority: "High", completed: false, projectId: 2 },
    { id: 7, name: "Create Social Content", category: "Life", date: "2026-02-26", time: "16:00", priority: "", completed: false },
    { id: 8, name: "Run", category: "Health", date: "2026-02-14", time: "07:00", priority: "", completed: false },
    { id: 9, name: "Edit Website", category: "Work", date: "2026-02-26", time: "10:00", priority: "", completed: false, projectId: 2 },
    { id: 10, name: "Write copy", category: "Life", date: "2026-02-19", time: "13:00", priority: "", completed: false },
    { id: 11, name: "Edit Website", category: "Work", date: "2026-01-11", time: "10:00", priority: "High", completed: false },
    { id: 12, name: "Write copy", category: "Work", date: "2026-01-11", time: "14:00", priority: "High", completed: false },
    { id: 13, name: "Edit Photo", category: "Personal", date: "2026-01-12", time: "09:00", priority: "", completed: false },
    { id: 14, name: "Write blog post", category: "Work", date: "2026-01-12", time: "11:00", priority: "High", completed: false, projectId: 1 },
    { id: 15, name: "Run", category: "Health", date: "2026-01-15", time: "07:00", priority: "", completed: false },
    { id: 16, name: "Edit Website", category: "Work", date: "2026-01-18", time: "15:00", priority: "High", completed: false, projectId: 2 },
    { id: 17, name: "Record video", category: "Work", date: "2026-01-18", time: "16:00", priority: "", completed: false },
    { id: 18, name: "Create Social Content", category: "Life", date: "2026-01-19", time: "10:00", priority: "", completed: false },
    { id: 19, name: "Call Repairman", category: "Life", date: "2026-01-19", time: "13:00", priority: "", completed: false },
  ]);

  private projectsSignal = signal<Project[]>([
    {
      id: 1,
      name: "Blog Refonte",
      description: "Refonte complète du blog avec nouveau design",
      color: "#8b5cf6",
      members: ["Alice", "Bob"],
      createdAt: "2026-01-01"
    },
    {
      id: 2,
      name: "Site Web V2",
      description: "Nouvelle version du site avec React",
      color: "#ec4899",
      members: ["Charlie", "Dave", "Eve"],
      createdAt: "2026-01-10"
    }
  ]);

  tasks = this.tasksSignal.asReadonly();
  projects = this.projectsSignal.asReadonly();

  addTask(task: Omit<Task, 'id'>) {
    const newTask = {
      ...task,
      id: Math.max(...this.tasksSignal().map(t => t.id), 0) + 1
    };
    this.tasksSignal.update(tasks => [...tasks, newTask]);
  }

  toggleTask(id: number) {
    this.tasksSignal.update(tasks =>
      tasks.map(task =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  }

  deleteTask(id: number) {
    this.tasksSignal.update(tasks => tasks.filter(task => task.id !== id));
  }

  getTasksByDate(date: string): Task[] {
    return this.tasksSignal().filter(task => task.date === date);
  }

  getTodayTasks(): Task[] {
    const today = new Date().toISOString().split('T')[0];
    return this.getTasksByDate(today);
  }

  getTomorrowTasks(): Task[] {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return this.getTasksByDate(tomorrow.toISOString().split('T')[0]);
  }

  getNext7DaysTasks(): Task[] {
    const today = new Date();
    const next7Days = new Date();
    next7Days.setDate(today.getDate() + 7);
    
    return this.tasksSignal().filter(task => {
      const taskDate = new Date(task.date);
      return taskDate > today && taskDate <= next7Days;
    });
  }

  updateTask(id: number, updates: Partial<Task>) {
    this.tasksSignal.update(tasks =>
      tasks.map(task =>
        task.id === id ? { ...task, ...updates } : task
      )
    );
  }

  // 🤖 PRIORISATION AUTOMATIQUE - Matrice Eisenhower améliorée
  getTasksWithPriorityScore = computed<TaskWithScore[]>(() => {
    const now = new Date();
    
    return this.tasksSignal()
      .filter(task => !task.completed)
      .map(task => {
        const urgencyScore = this.calculateUrgencyScore(task, now);
        const importanceScore = this.calculateImportanceScore(task);
        const totalScore = urgencyScore + importanceScore;

        return {
          ...task,
          urgencyScore,
          importanceScore,
          totalScore
        };
      })
      .sort((a, b) => b.totalScore - a.totalScore);
  });

  // Calcul du score d'urgence (basé sur la deadline)
  private calculateUrgencyScore(task: Task, now: Date): number {
    const taskDate = new Date(task.date);
    const hoursUntilDeadline = (taskDate.getTime() - now.getTime()) / (1000 * 60 * 60);

    // Plus la deadline est proche, plus le score est élevé
    if (hoursUntilDeadline < 0) return 100; // En retard = très urgent
    if (hoursUntilDeadline < 24) return 80; // Moins de 24h
    if (hoursUntilDeadline < 48) return 60; // Moins de 2 jours
    if (hoursUntilDeadline < 72) return 40; // Moins de 3 jours
    if (hoursUntilDeadline < 168) return 20; // Moins d'une semaine
    
    return 10; // Plus d'une semaine
  }

  // Calcul du score d'importance (basé sur la priorité manuelle)
  private calculateImportanceScore(task: Task): number {
    const priorityScores = {
      'High': 80,
      'Medium': 50,
      'Low': 20,
      '': 30 // Par défaut si pas de priorité
    };

    let score = priorityScores[task.priority];

    // Bonus pour certaines catégories
    if (task.category === 'Work') score += 10;
    if (task.category === 'Health') score += 5;

    // Bonus si la tâche a un temps défini (plus engageant)
    if (task.time) score += 5;

    return score;
  }

  // Suggestions de réorganisation intelligente
  getSuggestedTaskOrder(): Task[] {
    return this.getTasksWithPriorityScore().map(t => {
      const { urgencyScore, importanceScore, totalScore, ...task } = t;
      return task;
    });
  }

  // Regrouper les tâches par catégorie Eisenhower
  getEisenhowerMatrix = computed(() => {
    const tasksWithScore = this.getTasksWithPriorityScore();

    return {
      urgentImportant: tasksWithScore.filter(t => t.urgencyScore >= 60 && t.importanceScore >= 60),
      notUrgentImportant: tasksWithScore.filter(t => t.urgencyScore < 60 && t.importanceScore >= 60),
      urgentNotImportant: tasksWithScore.filter(t => t.urgencyScore >= 60 && t.importanceScore < 60),
      notUrgentNotImportant: tasksWithScore.filter(t => t.urgencyScore < 60 && t.importanceScore < 60)
    };
  });

  // Auto-suggérer une meilleure date pour une tâche
  suggestBetterDate(taskId: number): string | null {
    const task = this.tasksSignal().find(t => t.id === taskId);
    if (!task || task.completed) return null;

    const allTasks = this.tasksSignal();
    const tasksByDate = new Map<string, Task[]>();

    // Grouper les tâches par date
    allTasks.forEach(t => {
      if (!t.completed) {
        if (!tasksByDate.has(t.date)) {
          tasksByDate.set(t.date, []);
        }
        tasksByDate.get(t.date)!.push(t);
      }
    });

    // Trouver un jour avec moins de 5 tâches dans les 7 prochains jours
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() + i);
      const dateStr = checkDate.toISOString().split('T')[0];

      const dayTasks = tasksByDate.get(dateStr) || [];
      if (dayTasks.length < 5) {
        return dateStr;
      }
    }

    return null;
  }

  // Obtenir les tâches recommandées pour aujourd'hui
  getRecommendedTasksForToday = computed<Task[]>(() => {
    const prioritized = this.getTasksWithPriorityScore();
    const today = new Date().toISOString().split('T')[0];
    
    // Tâches du jour + tâches très urgentes
    return prioritized
      .filter(t => t.date === today || t.urgencyScore >= 80)
      .slice(0, 5)
      .map(t => {
        const { urgencyScore, importanceScore, totalScore, ...task } = t;
        return task;
      });
  });

  // Auto-prioriser toutes les tâches selon le score
  autoPrioritizeTasks() {
    const tasksWithScore = this.getTasksWithPriorityScore();
    
    this.tasksSignal.update(tasks =>
      tasks.map(task => {
        const scored = tasksWithScore.find(t => t.id === task.id);
        if (!scored || task.completed) return task;

        let autoPriority: 'High' | 'Medium' | 'Low' | '' = '';
        
        if (scored.totalScore >= 120) autoPriority = 'High';
        else if (scored.totalScore >= 80) autoPriority = 'Medium';
        else if (scored.totalScore >= 40) autoPriority = 'Low';

        return {
          ...task,
          autoPriority: scored.totalScore,
          // On peut optionnellement mettre à jour la priorité manuelle
          // priority: autoPriority
        };
      })
    );
  }

  // 📁 GESTION DES PROJETS
  addProject(project: Omit<Project, 'id' | 'createdAt'>) {
    const newProject = {
      ...project,
      id: Math.max(...this.projectsSignal().map(p => p.id), 0) + 1,
      createdAt: new Date().toISOString().split('T')[0]
    };
    this.projectsSignal.update(projects => [...projects, newProject]);
    return newProject;
  }

  updateProject(id: number, updates: Partial<Project>) {
    this.projectsSignal.update(projects =>
      projects.map(project =>
        project.id === id ? { ...project, ...updates } : project
      )
    );
  }

  deleteProject(id: number) {
    // Retirer le projectId des tâches associées
    this.tasksSignal.update(tasks =>
      tasks.map(task =>
        task.projectId === id ? { ...task, projectId: undefined } : task
      )
    );
    this.projectsSignal.update(projects => projects.filter(p => p.id !== id));
  }

  // Calculer la progression d'un projet
  getProjectProgress(projectId: number): ProjectProgress | null {
    const project = this.projectsSignal().find(p => p.id === projectId);
    if (!project) return null;

    const projectTasks = this.tasksSignal().filter(t => t.projectId === projectId);
    const totalTasks = projectTasks.length;
    const completedTasks = projectTasks.filter(t => t.completed).length;
    const progressPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    const remainingTasks = totalTasks - completedTasks;

    return {
      project,
      totalTasks,
      completedTasks,
      progressPercentage,
      remainingTasks
    };
  }

  // Obtenir tous les projets avec leur progression
  getAllProjectsProgress = computed<ProjectProgress[]>(() => {
    return this.projectsSignal().map(project => {
      const projectTasks = this.tasksSignal().filter(t => t.projectId === project.id);
      const totalTasks = projectTasks.length;
      const completedTasks = projectTasks.filter(t => t.completed).length;
      const progressPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
      const remainingTasks = totalTasks - completedTasks;

      return {
        project,
        totalTasks,
        completedTasks,
        progressPercentage,
        remainingTasks
      };
    });
  });

  // Assigner une tâche à un projet
  assignTaskToProject(taskId: number, projectId: number | undefined) {
    this.updateTask(taskId, { projectId });
  }

  // Obtenir les tâches d'un projet
  getProjectTasks(projectId: number): Task[] {
    return this.tasksSignal().filter(t => t.projectId === projectId);
  }
}
