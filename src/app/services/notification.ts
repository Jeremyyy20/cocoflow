import { Injectable, signal, computed, effect } from '@angular/core';
import { TaskService, Task } from './task';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'deadline' | 'reminder' | 'achievement' | 'suggestion' | 'warning';
  priority: 'high' | 'medium' | 'low';
  timestamp: string;
  read: boolean;
  actionable: boolean;
  taskId?: number;
}

export interface ReminderSettings {
  enabled: boolean;
  beforeDeadlineMinutes: number[];
  dailySummaryTime: string;
  weeklyReviewDay: number;
  emailNotifications: boolean;
  browserNotifications: boolean;
  soundEnabled: boolean;
}

export interface SmartSuggestion {
  id: string;
  title: string;
  description: string;
  action: string;
  icon: string;
  priority: number;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationsSignal = signal<Notification[]>([]);
  private settingsSignal = signal<ReminderSettings>({
    enabled: true,
    beforeDeadlineMinutes: [1440, 60, 15], // 24h, 1h, 15min avant
    dailySummaryTime: '08:00',
    weeklyReviewDay: 1, // Lundi
    emailNotifications: false,
    browserNotifications: true,
    soundEnabled: true
  });

  private lastCheckDate = signal<string>(new Date().toISOString().split('T')[0]);

  notifications = computed(() => this.notificationsSignal());
  unreadCount = computed(() => this.notificationsSignal().filter(n => !n.read).length);
  settings = computed(() => this.settingsSignal());

  constructor(private taskService: TaskService) {
    this.loadSettings();
    this.loadNotifications();
    this.requestBrowserPermission();
    
    // Vérifier les rappels toutes les minutes
    setInterval(() => this.checkReminders(), 60000);
    
    // Vérification initiale
    this.checkReminders();
    this.checkDailySummary();
    this.checkWeeklyReview();

    effect(() => {
      this.saveNotifications();
      this.saveSettings();
    });
  }

  // Vérifier les rappels
  private checkReminders() {
    if (!this.settingsSignal().enabled) return;

    const now = new Date();
    const tasks = this.taskService.tasks();

    tasks.forEach(task => {
      if (task.completed) return;

      const taskDateTime = this.parseTaskDateTime(task);
      if (!taskDateTime) return;

      const minutesUntilTask = Math.floor((taskDateTime.getTime() - now.getTime()) / 60000);

      // Vérifier si on doit envoyer un rappel
      this.settingsSignal().beforeDeadlineMinutes.forEach(minutes => {
        if (Math.abs(minutesUntilTask - minutes) < 1) {
          this.createDeadlineNotification(task, minutes);
        }
      });

      // Tâche en retard
      if (minutesUntilTask < -60 && minutesUntilTask > -120) {
        this.createOverdueNotification(task);
      }
    });

    // Vérifier les tâches prioritaires du jour
    this.checkTodayPriorityTasks();
  }

  // Créer une notification de deadline
  private createDeadlineNotification(task: Task, minutesBefore: number) {
    const existing = this.notificationsSignal().find(
      n => n.taskId === task.id && n.type === 'deadline' && !n.read
    );
    
    if (existing) return;

    let timeText = '';
    if (minutesBefore >= 1440) {
      timeText = `dans ${Math.floor(minutesBefore / 1440)} jour(s)`;
    } else if (minutesBefore >= 60) {
      timeText = `dans ${Math.floor(minutesBefore / 60)} heure(s)`;
    } else {
      timeText = `dans ${minutesBefore} minutes`;
    }

    const notification: Notification = {
      id: crypto.randomUUID(),
      title: `⏰ Deadline approchante`,
      message: `"${task.name}" est prévu ${timeText}`,
      type: 'deadline',
      priority: task.priority === 'High' ? 'high' : 'medium',
      timestamp: new Date().toISOString(),
      read: false,
      actionable: true,
      taskId: task.id
    };

    this.addNotification(notification);
    this.showBrowserNotification(notification);
  }

  // Notification de tâche en retard
  private createOverdueNotification(task: Task) {
    const existing = this.notificationsSignal().find(
      n => n.taskId === task.id && n.type === 'warning' && !n.read
    );
    
    if (existing) return;

    const notification: Notification = {
      id: crypto.randomUUID(),
      title: `⚠️ Tâche en retard`,
      message: `"${task.name}" devait être terminée`,
      type: 'warning',
      priority: 'high',
      timestamp: new Date().toISOString(),
      read: false,
      actionable: true,
      taskId: task.id
    };

    this.addNotification(notification);
  }

  // Vérifier les tâches prioritaires du jour
  private checkTodayPriorityTasks() {
    const today = new Date().toISOString().split('T')[0];
    const currentDate = this.lastCheckDate();

    if (currentDate === today) return;

    const todayTasks = this.taskService.tasks().filter(
      t => t.date === today && !t.completed && t.priority === 'High'
    );

    if (todayTasks.length > 0) {
      const notification: Notification = {
        id: crypto.randomUUID(),
        title: `🔥 ${todayTasks.length} tâche(s) prioritaire(s) aujourd'hui`,
        message: `Tu as ${todayTasks.length} tâche(s) haute priorité à terminer`,
        type: 'reminder',
        priority: 'high',
        timestamp: new Date().toISOString(),
        read: false,
        actionable: false
      };

      this.addNotification(notification);
    }

    this.lastCheckDate.set(today);
  }

  // Vérifier le résumé quotidien
  private checkDailySummary() {
    const settings = this.settingsSignal();
    if (!settings.enabled) return;

    const now = new Date();
    const [hours, minutes] = settings.dailySummaryTime.split(':').map(Number);
    
    const summaryTime = new Date();
    summaryTime.setHours(hours, minutes, 0, 0);

    // Si c'est l'heure du résumé (avec une marge de 1 minute)
    if (Math.abs(now.getTime() - summaryTime.getTime()) < 60000) {
      this.createDailySummary();
    }
  }

  // Créer un résumé quotidien
  private createDailySummary() {
    const tasks = this.taskService.tasks();
    const today = new Date().toISOString().split('T')[0];
    const todayTasks = tasks.filter(t => t.date === today && !t.completed);

    if (todayTasks.length === 0) return;

    const highPriority = todayTasks.filter(t => t.priority === 'High').length;
    
    const notification: Notification = {
      id: crypto.randomUUID(),
      title: `📋 Résumé du jour`,
      message: `Tu as ${todayTasks.length} tâche(s) prévues aujourd'hui${highPriority > 0 ? `, dont ${highPriority} prioritaire(s)` : ''}`,
      type: 'reminder',
      priority: 'medium',
      timestamp: new Date().toISOString(),
      read: false,
      actionable: false
    };

    this.addNotification(notification);
  }

  // Vérifier la revue hebdomadaire
  private checkWeeklyReview() {
    const settings = this.settingsSignal();
    if (!settings.enabled) return;

    const now = new Date();
    
    // Si c'est le jour de la revue hebdomadaire et qu'on n'a pas encore envoyé
    if (now.getDay() === settings.weeklyReviewDay) {
      this.createWeeklyReview();
    }
  }

  // Créer une revue hebdomadaire
  private createWeeklyReview() {
    const existing = this.notificationsSignal().find(
      n => n.type === 'reminder' && n.title.includes('Revue hebdomadaire') && !n.read
    );
    
    if (existing) return;

    const tasks = this.taskService.tasks();
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    
    const weekTasks = tasks.filter(t => {
      const taskDate = new Date(t.date);
      return taskDate >= weekStart;
    });

    const completed = weekTasks.filter(t => t.completed).length;
    const total = weekTasks.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    const notification: Notification = {
      id: crypto.randomUUID(),
      title: `📊 Revue hebdomadaire`,
      message: `Cette semaine : ${completed}/${total} tâches complétées (${percentage}%)`,
      type: 'reminder',
      priority: 'low',
      timestamp: new Date().toISOString(),
      read: false,
      actionable: false
    };

    this.addNotification(notification);
  }

  // Suggestions intelligentes
  getSmartSuggestions = computed<SmartSuggestion[]>(() => {
    const tasks = this.taskService.tasks();
    const suggestions: SmartSuggestion[] = [];
    const now = new Date();

    // Suggestion 1: Tâches en retard
    const overdueTasks = tasks.filter(t => {
      if (t.completed) return false;
      const taskDate = this.parseTaskDateTime(t);
      return taskDate && taskDate < now;
    });

    if (overdueTasks.length > 0) {
      suggestions.push({
        id: 'overdue_tasks',
        title: 'Tâches en retard',
        description: `Tu as ${overdueTasks.length} tâche(s) en retard. Priorise-les !`,
        action: 'Voir les tâches',
        icon: '⚠️',
        priority: 10
      });
    }

    // Suggestion 2: Trop de tâches un jour
    const tasksByDate = new Map<string, Task[]>();
    tasks.forEach(task => {
      if (task.completed) return;
      if (!tasksByDate.has(task.date)) {
        tasksByDate.set(task.date, []);
      }
      tasksByDate.get(task.date)!.push(task);
    });

    tasksByDate.forEach((dayTasks, date) => {
      if (dayTasks.length > 8) {
        const dateObj = new Date(date);
        if (dateObj > now) {
          suggestions.push({
            id: `too_many_${date}`,
            title: 'Jour surchargé',
            description: `${dayTasks.length} tâches prévues le ${dateObj.toLocaleDateString('fr')}. Répartis-les.`,
            action: 'Réorganiser',
            icon: '📅',
            priority: 7
          });
        }
      }
    });

    // Suggestion 3: Pas de tâche cette semaine
    const nextWeek = new Date(now);
    nextWeek.setDate(now.getDate() + 7);
    const upcomingTasks = tasks.filter(t => {
      const taskDate = new Date(t.date);
      return taskDate >= now && taskDate <= nextWeek && !t.completed;
    });

    if (upcomingTasks.length === 0) {
      suggestions.push({
        id: 'no_tasks_week',
        title: 'Planifie ta semaine',
        description: 'Aucune tâche prévue cette semaine. Ajoute tes objectifs !',
        action: 'Ajouter des tâches',
        icon: '📝',
        priority: 5
      });
    }

    // Suggestion 4: Beaucoup de tâches non prioritaires
    const nonPriorityTasks = tasks.filter(t => !t.completed && !t.priority);
    if (nonPriorityTasks.length > 10) {
      suggestions.push({
        id: 'set_priorities',
        title: 'Définir les priorités',
        description: `${nonPriorityTasks.length} tâches sans priorité. Organise-toi !`,
        action: 'Prioriser',
        icon: '🎯',
        priority: 6
      });
    }

    // Suggestion 5: Bon équilibre
    const categories = new Set(tasks.filter(t => !t.completed).map(t => t.category));
    if (categories.size >= 4 && upcomingTasks.length > 0 && upcomingTasks.length < 15) {
      suggestions.push({
        id: 'good_balance',
        title: 'Bon équilibre !',
        description: 'Ta planification est équilibrée. Continue comme ça ! 🎉',
        action: '',
        icon: '✅',
        priority: 1
      });
    }

    return suggestions.sort((a, b) => b.priority - a.priority);
  });

  // Ajouter une notification
  private addNotification(notification: Notification) {
    this.notificationsSignal.update(notifications => [notification, ...notifications]);
  }

  // Marquer comme lu
  markAsRead(notificationId: string) {
    this.notificationsSignal.update(notifications =>
      notifications.map(n =>
        n.id === notificationId ? { ...n, read: true } : n
      )
    );
  }

  // Marquer toutes comme lues
  markAllAsRead() {
    this.notificationsSignal.update(notifications =>
      notifications.map(n => ({ ...n, read: true }))
    );
  }

  // Supprimer une notification
  deleteNotification(notificationId: string) {
    this.notificationsSignal.update(notifications =>
      notifications.filter(n => n.id !== notificationId)
    );
  }

  // Notification du navigateur
  private async requestBrowserPermission() {
    if (!('Notification' in window)) return;
    
    if (Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  }

  private showBrowserNotification(notification: Notification) {
    if (!this.settingsSignal().browserNotifications) return;
    if (!('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    new Notification(notification.title, {
      body: notification.message,
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      tag: notification.id
    });

    if (this.settingsSignal().soundEnabled) {
      this.playNotificationSound();
    }
  }

  private playNotificationSound() {
    // Créer un son simple
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  }

  // Utilitaires
  private parseTaskDateTime(task: Task): Date | null {
    if (!task.date) return null;
    
    const dateTime = task.time 
      ? `${task.date}T${task.time}` 
      : `${task.date}T23:59`;
    
    return new Date(dateTime);
  }

  // Paramètres
  updateSettings(settings: Partial<ReminderSettings>) {
    this.settingsSignal.update(current => ({ ...current, ...settings }));
  }

  // Persistence
  private saveNotifications() {
    localStorage.setItem('notifications', JSON.stringify(this.notificationsSignal()));
  }

  private loadNotifications() {
    const saved = localStorage.getItem('notifications');
    if (saved) {
      try {
        const notifications = JSON.parse(saved);
        this.notificationsSignal.set(notifications);
      } catch (e) {
        console.error('Failed to load notifications', e);
      }
    }
  }

  private saveSettings() {
    localStorage.setItem('notification_settings', JSON.stringify(this.settingsSignal()));
  }

  private loadSettings() {
    const saved = localStorage.getItem('notification_settings');
    if (saved) {
      try {
        const settings = JSON.parse(saved);
        this.settingsSignal.set(settings);
      } catch (e) {
        console.error('Failed to load settings', e);
      }
    }
  }

  // Manuel: créer une notification d'achievement
  createAchievementNotification(title: string, message: string) {
    const notification: Notification = {
      id: crypto.randomUUID(),
      title,
      message,
      type: 'achievement',
      priority: 'medium',
      timestamp: new Date().toISOString(),
      read: false,
      actionable: false
    };

    this.addNotification(notification);
    this.showBrowserNotification(notification);
  }
}
