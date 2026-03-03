import { Injectable, signal, computed } from '@angular/core';
import { TaskService, Task } from './task';

export interface WeeklyStats {
  tasksCompleted: number;
  tasksTotal: number;
  completionRate: number;
  highPriorityCompleted: number;
  highPriorityTotal: number;
  categoriesStats: CategoryStats[];
  productivityScore: number;
  streak: number;
}

export interface CategoryStats {
  category: string;
  completed: number;
  total: number;
  completionRate: number;
  averageTimeSpent?: number;
}

export interface Insight {
  type: 'warning' | 'success' | 'info';
  message: string;
  icon: string;
}

export interface ProgressData {
  label: string;
  value: number;
  max: number;
  percentage: number;
  color: string;
}

@Injectable({
  providedIn: 'root'
})
export class AnalyticsService {
  private weeklyGoal = signal(20); // Objectif hebdomadaire de tâches
  private dailyGoal = signal(3); // Objectif quotidien de tâches
  
  constructor(private taskService: TaskService) {}

  // Calcul automatique des statistiques hebdomadaires
  getWeeklyStats = computed<WeeklyStats>(() => {
    const tasks = this.taskService.tasks();
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    weekStart.setHours(0, 0, 0, 0);
    
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);

    const weekTasks = tasks.filter(task => {
      const taskDate = new Date(task.date);
      return taskDate >= weekStart && taskDate < weekEnd;
    });

    const completed = weekTasks.filter(t => t.completed).length;
    const total = weekTasks.length;
    const completionRate = total > 0 ? (completed / total) * 100 : 0;

    const highPriorityTasks = weekTasks.filter(t => t.priority === 'High');
    const highPriorityCompleted = highPriorityTasks.filter(t => t.completed).length;

    // Statistiques par catégorie
    const categoriesMap = new Map<string, { completed: number; total: number }>();
    weekTasks.forEach(task => {
      const stats = categoriesMap.get(task.category) || { completed: 0, total: 0 };
      stats.total++;
      if (task.completed) stats.completed++;
      categoriesMap.set(task.category, stats);
    });

    const categoriesStats: CategoryStats[] = Array.from(categoriesMap.entries()).map(
      ([category, stats]) => ({
        category,
        completed: stats.completed,
        total: stats.total,
        completionRate: (stats.completed / stats.total) * 100
      })
    );

    // Score de productivité (0-100)
    const productivityScore = this.calculateProductivityScore(completionRate, highPriorityCompleted, highPriorityTasks.length);
    
    // Streak de jours consécutifs avec au moins une tâche complétée
    const streak = this.calculateStreak(tasks);

    return {
      tasksCompleted: completed,
      tasksTotal: total,
      completionRate,
      highPriorityCompleted,
      highPriorityTotal: highPriorityTasks.length,
      categoriesStats,
      productivityScore,
      streak
    };
  });

  // Calcul des objectifs atteints
  getGoalsProgress = computed<ProgressData[]>(() => {
    const stats = this.getWeeklyStats();
    const todayTasks = this.getTodayCompletedTasks();
    
    return [
      {
        label: 'Objectif hebdomadaire',
        value: stats.tasksCompleted,
        max: this.weeklyGoal(),
        percentage: Math.min((stats.tasksCompleted / this.weeklyGoal()) * 100, 100),
        color: stats.tasksCompleted >= this.weeklyGoal() ? '#10b981' : '#8b5cf6'
      },
      {
        label: 'Objectif du jour',
        value: todayTasks,
        max: this.dailyGoal(),
        percentage: Math.min((todayTasks / this.dailyGoal()) * 100, 100),
        color: todayTasks >= this.dailyGoal() ? '#10b981' : '#f59e0b'
      },
      {
        label: 'Tâches prioritaires',
        value: stats.highPriorityCompleted,
        max: stats.highPriorityTotal,
        percentage: stats.highPriorityTotal > 0 ? (stats.highPriorityCompleted / stats.highPriorityTotal) * 100 : 0,
        color: '#ef4444'
      }
    ];
  });

  // Insights automatiques
  getInsights = computed<Insight[]>(() => {
    const stats = this.getWeeklyStats();
    const insights: Insight[] = [];

    // Analyse du taux de complétion
    if (stats.completionRate >= 80) {
      insights.push({
        type: 'success',
        message: `Excellent ! Tu as complété ${stats.completionRate.toFixed(0)}% de tes objectifs cette semaine 🎉`,
        icon: '🎯'
      });
    } else if (stats.completionRate < 50) {
      insights.push({
        type: 'warning',
        message: `Seulement ${stats.completionRate.toFixed(0)}% de tâches complétées. Essaie de réduire ta charge de travail.`,
        icon: '⚠️'
      });
    }

    // Analyse des tâches prioritaires
    if (stats.highPriorityTotal > 0 && stats.highPriorityCompleted < stats.highPriorityTotal) {
      insights.push({
        type: 'info',
        message: `Tu as encore ${stats.highPriorityTotal - stats.highPriorityCompleted} tâches prioritaires à terminer.`,
        icon: '🔥'
      });
    }

    // Analyse du streak
    if (stats.streak >= 7) {
      insights.push({
        type: 'success',
        message: `Incroyable ! ${stats.streak} jours de suite avec au moins une tâche complétée 🔥`,
        icon: '⚡'
      });
    }

    // Analyse par catégorie
    const workCategory = stats.categoriesStats.find(c => c.category === 'Work');
    if (workCategory && workCategory.total > 10) {
      insights.push({
        type: 'warning',
        message: `Tu as ${workCategory.total} tâches "Work" cette semaine. Pense à équilibrer ta charge.`,
        icon: '💼'
      });
    }

    // Score de productivité
    if (stats.productivityScore >= 85) {
      insights.push({
        type: 'success',
        message: `Score de productivité : ${stats.productivityScore}/100. Tu es au top ! 🚀`,
        icon: '📈'
      });
    } else if (stats.productivityScore < 50) {
      insights.push({
        type: 'info',
        message: `Score de productivité : ${stats.productivityScore}/100. Concentre-toi sur les tâches prioritaires.`,
        icon: '📊'
      });
    }

    return insights;
  });

  // Calculs pour données de graphiques
  getCompletionTrend(days: number = 30): { date: string; completed: number; total: number }[] {
    const tasks = this.taskService.tasks();
    const today = new Date();
    const trend: { date: string; completed: number; total: number }[] = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      const dayTasks = tasks.filter(t => t.date === dateStr);
      trend.push({
        date: dateStr,
        completed: dayTasks.filter(t => t.completed).length,
        total: dayTasks.length
      });
    }

    return trend;
  }

  // Heatmap des habitudes (pour visualisation)
  getHabitHeatmap(category?: string): { date: string; intensity: number }[] {
    const tasks = this.taskService.tasks();
    const today = new Date();
    const heatmap: { date: string; intensity: number }[] = [];

    for (let i = 90; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      const dayTasks = tasks.filter(t => {
        if (category) {
          return t.date === dateStr && t.category === category;
        }
        return t.date === dateStr;
      });

      const completed = dayTasks.filter(t => t.completed).length;
      heatmap.push({
        date: dateStr,
        intensity: completed
      });
    }

    return heatmap;
  }

  // Méthodes privées
  private calculateProductivityScore(completionRate: number, highPriorityCompleted: number, highPriorityTotal: number): number {
    const baseScore = completionRate * 0.6; // 60% du score basé sur le taux de complétion
    const priorityScore = highPriorityTotal > 0 ? (highPriorityCompleted / highPriorityTotal) * 0.4 * 100 : 0; // 40% basé sur les tâches prioritaires
    return Math.round(baseScore + priorityScore);
  }

  private calculateStreak(tasks: Task[]): number {
    const sortedDates = [...new Set(tasks.filter(t => t.completed).map(t => t.date))].sort().reverse();
    
    if (sortedDates.length === 0) return 0;

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < sortedDates.length; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() - i);
      const checkDateStr = checkDate.toISOString().split('T')[0];

      if (sortedDates.includes(checkDateStr)) {
        streak++;
      } else {
        break;
      }
    }

    return streak;
  }

  private getTodayCompletedTasks(): number {
    const today = new Date().toISOString().split('T')[0];
    return this.taskService.tasks().filter(t => t.date === today && t.completed).length;
  }

  // Méthodes pour ajuster les objectifs
  setWeeklyGoal(goal: number) {
    this.weeklyGoal.set(goal);
  }

  setDailyGoal(goal: number) {
    this.dailyGoal.set(goal);
  }
}
