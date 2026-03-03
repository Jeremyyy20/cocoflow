import { Injectable, signal, computed, effect } from '@angular/core';
import { TaskService, Task } from './task';

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedDate?: string;
  condition: (stats: PlayerStats) => boolean;
}

export interface PlayerStats {
  level: number;
  xp: number;
  xpToNextLevel: number;
  totalTasksCompleted: number;
  totalHighPriorityCompleted: number;
  streak: number;
  badges: Badge[];
  recentRewards: Reward[];
}

export interface Reward {
  id: string;
  title: string;
  description: string;
  icon: string;
  timestamp: string;
  xpGained: number;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  reward: number;
  completed: boolean;
  expiresAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class GamificationService {
  // Signals
  private xpSignal = signal(0);
  private levelSignal = signal(1);
  private totalTasksCompletedSignal = signal(0);
  private totalHighPriorityCompletedSignal = signal(0);
  private streakSignal = signal(0);
  private unlockedBadgesSignal = signal<string[]>([]);
  private recentRewardsSignal = signal<Reward[]>([]);
  private challengesSignal = signal<Challenge[]>([]);

  // XP par type de tâche
  private readonly XP_VALUES = {
    task: 10,
    highPriority: 25,
    mediumPriority: 15,
    lowPriority: 10,
    streakBonus: 5,
    challengeCompletion: 50
  };

  // Badges disponibles
  private readonly ALL_BADGES: Badge[] = [
    {
      id: 'first_task',
      name: 'Premier Pas',
      description: 'Complète ta première tâche',
      icon: '🎯',
      unlocked: false,
      condition: (stats) => stats.totalTasksCompleted >= 1
    },
    {
      id: 'task_master_10',
      name: 'Débutant',
      description: 'Complète 10 tâches',
      icon: '⭐',
      unlocked: false,
      condition: (stats) => stats.totalTasksCompleted >= 10
    },
    {
      id: 'task_master_50',
      name: 'Intermédiaire',
      description: 'Complète 50 tâches',
      icon: '🌟',
      unlocked: false,
      condition: (stats) => stats.totalTasksCompleted >= 50
    },
    {
      id: 'task_master_100',
      name: 'Expert',
      description: 'Complète 100 tâches',
      icon: '💫',
      unlocked: false,
      condition: (stats) => stats.totalTasksCompleted >= 100
    },
    {
      id: 'priority_master',
      name: 'Priorité Absolue',
      description: 'Complète 20 tâches prioritaires',
      icon: '🔥',
      unlocked: false,
      condition: (stats) => stats.totalHighPriorityCompleted >= 20
    },
    {
      id: 'streak_7',
      name: 'Une Semaine',
      description: '7 jours consécutifs',
      icon: '⚡',
      unlocked: false,
      condition: (stats) => stats.streak >= 7
    },
    {
      id: 'streak_30',
      name: 'Un Mois',
      description: '30 jours consécutifs',
      icon: '🔮',
      unlocked: false,
      condition: (stats) => stats.streak >= 30
    },
    {
      id: 'level_5',
      name: 'Niveau 5',
      description: 'Atteins le niveau 5',
      icon: '🏆',
      unlocked: false,
      condition: (stats) => stats.level >= 5
    },
    {
      id: 'level_10',
      name: 'Niveau 10',
      description: 'Atteins le niveau 10',
      icon: '👑',
      unlocked: false,
      condition: (stats) => stats.level >= 10
    },
    {
      id: 'early_bird',
      name: 'Lève-Tôt',
      description: 'Complète une tâche avant 8h',
      icon: '🌅',
      unlocked: false,
      condition: () => false // Vérifiée manuellement
    },
    {
      id: 'night_owl',
      name: 'Oiseau de Nuit',
      description: 'Complète une tâche après 22h',
      icon: '🌙',
      unlocked: false,
      condition: () => false // Vérifiée manuellement
    },
    {
      id: 'balanced',
      name: 'Équilibré',
      description: 'Complète des tâches dans 5 catégories différentes',
      icon: '⚖️',
      unlocked: false,
      condition: () => false // Vérifiée manuellement
    }
  ];

  constructor(private taskService: TaskService) {
    this.loadProgress();
    this.generateWeeklyChallenges();
    
    // Auto-save on changes
    effect(() => {
      this.saveProgress();
    });
  }

  // Computed values
  playerStats = computed<PlayerStats>(() => {
    const xp = this.xpSignal();
    const level = this.levelSignal();
    const badges = this.getBadgesState();
    
    return {
      level,
      xp,
      xpToNextLevel: this.calculateXPForLevel(level + 1),
      totalTasksCompleted: this.totalTasksCompletedSignal(),
      totalHighPriorityCompleted: this.totalHighPriorityCompletedSignal(),
      streak: this.streakSignal(),
      badges,
      recentRewards: this.recentRewardsSignal().slice(0, 5)
    };
  });

  challenges = computed<Challenge[]>(() => this.challengesSignal());

  // Ajouter de l'XP quand une tâche est complétée
  onTaskCompleted(task: Task) {
    let xpGained = this.XP_VALUES.task;
    let rewardTitle = 'Tâche complétée !';

    // Bonus selon la priorité
    if (task.priority === 'High') {
      xpGained = this.XP_VALUES.highPriority;
      rewardTitle = 'Tâche prioritaire complétée !';
      this.totalHighPriorityCompletedSignal.update(v => v + 1);
    } else if (task.priority === 'Medium') {
      xpGained = this.XP_VALUES.mediumPriority;
    } else if (task.priority === 'Low') {
      xpGained = this.XP_VALUES.lowPriority;
    }

    // Bonus de streak
    const streakBonus = this.streakSignal() * this.XP_VALUES.streakBonus;
    xpGained += streakBonus;

    // Badges spéciaux basés sur l'heure
    const hour = new Date().getHours();
    if (hour < 8) {
      this.unlockBadge('early_bird');
      xpGained += 10;
    } else if (hour >= 22) {
      this.unlockBadge('night_owl');
      xpGained += 10;
    }

    // Ajouter l'XP
    this.addXP(xpGained);
    this.totalTasksCompletedSignal.update(v => v + 1);

    // Créer une récompense
    this.addReward({
      id: crypto.randomUUID(),
      title: rewardTitle,
      description: `${task.name} - +${xpGained} XP`,
      icon: task.priority === 'High' ? '🔥' : '✅',
      timestamp: new Date().toISOString(),
      xpGained
    });

    // Vérifier les badges
    this.checkAndUnlockBadges();

    // Mettre à jour les challenges
    this.updateChallenges();

    // Calculer le streak
    this.updateStreak();
  }

  // Ajouter de l'XP
  private addXP(amount: number) {
    const currentXP = this.xpSignal();
    const currentLevel = this.levelSignal();
    const newXP = currentXP + amount;

    const xpForNextLevel = this.calculateXPForLevel(currentLevel + 1);

    if (newXP >= xpForNextLevel) {
      // Level up !
      this.levelUp(currentLevel + 1, newXP - xpForNextLevel);
    } else {
      this.xpSignal.set(newXP);
    }
  }

  // Level up
  private levelUp(newLevel: number, remainingXP: number) {
    this.levelSignal.set(newLevel);
    this.xpSignal.set(remainingXP);

    this.addReward({
      id: crypto.randomUUID(),
      title: `🎉 NIVEAU ${newLevel} !`,
      description: `Félicitations ! Tu es maintenant niveau ${newLevel}`,
      icon: '🎊',
      timestamp: new Date().toISOString(),
      xpGained: 0
    });

    // Vérifier les badges de niveau
    this.checkAndUnlockBadges();
  }

  // Calculer l'XP nécessaire pour un niveau
  private calculateXPForLevel(level: number): number {
    return Math.floor(100 * Math.pow(1.5, level - 1));
  }

  // Vérifier et débloquer les badges
  private checkAndUnlockBadges() {
    const stats = this.playerStats();
    
    this.ALL_BADGES.forEach(badge => {
      if (!this.unlockedBadgesSignal().includes(badge.id) && badge.condition(stats)) {
        this.unlockBadge(badge.id);
      }
    });
  }

  // Débloquer un badge
  private unlockBadge(badgeId: string) {
    if (this.unlockedBadgesSignal().includes(badgeId)) return;

    this.unlockedBadgesSignal.update(badges => [...badges, badgeId]);
    
    const badge = this.ALL_BADGES.find(b => b.id === badgeId);
    if (badge) {
      this.addReward({
        id: crypto.randomUUID(),
        title: `🏅 Badge débloqué !`,
        description: `${badge.icon} ${badge.name} - ${badge.description}`,
        icon: badge.icon,
        timestamp: new Date().toISOString(),
        xpGained: 50
      });
      
      this.addXP(50); // Bonus XP pour débloquer un badge
    }
  }

  // Obtenir l'état de tous les badges
  private getBadgesState(): Badge[] {
    const unlockedIds = this.unlockedBadgesSignal();
    return this.ALL_BADGES.map(badge => ({
      ...badge,
      unlocked: unlockedIds.includes(badge.id),
      unlockedDate: unlockedIds.includes(badge.id) ? new Date().toISOString() : undefined
    }));
  }

  // Ajouter une récompense
  private addReward(reward: Reward) {
    this.recentRewardsSignal.update(rewards => [reward, ...rewards].slice(0, 10));
  }

  // Générer les défis hebdomadaires
  private generateWeeklyChallenges() {
    const today = new Date();
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);

    const challenges: Challenge[] = [
      {
        id: 'weekly_complete_15',
        title: 'Compléter 15 tâches',
        description: 'Termine 15 tâches cette semaine',
        progress: 0,
        target: 15,
        reward: 100,
        completed: false,
        expiresAt: nextWeek.toISOString()
      },
      {
        id: 'weekly_high_priority_5',
        title: '5 tâches prioritaires',
        description: 'Complète 5 tâches haute priorité',
        progress: 0,
        target: 5,
        reward: 75,
        completed: false,
        expiresAt: nextWeek.toISOString()
      },
      {
        id: 'weekly_all_categories',
        title: 'Toutes les catégories',
        description: 'Complète au moins une tâche dans chaque catégorie',
        progress: 0,
        target: 5,
        reward: 150,
        completed: false,
        expiresAt: nextWeek.toISOString()
      }
    ];

    this.challengesSignal.set(challenges);
  }

  // Mettre à jour les challenges
  private updateChallenges() {
    const tasks = this.taskService.tasks();
    const completedTasks = tasks.filter(t => t.completed);
    
    this.challengesSignal.update(challenges => 
      challenges.map(challenge => {
        let newProgress = challenge.progress;

        if (challenge.id === 'weekly_complete_15') {
          newProgress = completedTasks.length;
        } else if (challenge.id === 'weekly_high_priority_5') {
          newProgress = completedTasks.filter(t => t.priority === 'High').length;
        } else if (challenge.id === 'weekly_all_categories') {
          const categories = new Set(completedTasks.map(t => t.category));
          newProgress = categories.size;
        }

        const isCompleted = newProgress >= challenge.target && !challenge.completed;
        
        if (isCompleted) {
          this.onChallengeCompleted(challenge);
        }

        return {
          ...challenge,
          progress: newProgress,
          completed: newProgress >= challenge.target
        };
      })
    );
  }

  // Challenge complété
  private onChallengeCompleted(challenge: Challenge) {
    this.addXP(challenge.reward);
    this.addReward({
      id: crypto.randomUUID(),
      title: '🎯 Challenge Complété !',
      description: `${challenge.title} - +${challenge.reward} XP`,
      icon: '🏆',
      timestamp: new Date().toISOString(),
      xpGained: challenge.reward
    });
  }

  // Mettre à jour le streak
  private updateStreak() {
    const tasks = this.taskService.tasks();
    const completedDates = [...new Set(tasks.filter(t => t.completed).map(t => t.date))].sort().reverse();
    
    if (completedDates.length === 0) {
      this.streakSignal.set(0);
      return;
    }

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i <= 365; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() - i);
      const checkDateStr = checkDate.toISOString().split('T')[0];

      if (completedDates.includes(checkDateStr)) {
        streak++;
      } else {
        break;
      }
    }

    this.streakSignal.set(streak);
  }

  // Sauvegarder la progression
  private saveProgress() {
    const data = {
      xp: this.xpSignal(),
      level: this.levelSignal(),
      totalTasksCompleted: this.totalTasksCompletedSignal(),
      totalHighPriorityCompleted: this.totalHighPriorityCompletedSignal(),
      streak: this.streakSignal(),
      unlockedBadges: this.unlockedBadgesSignal(),
      recentRewards: this.recentRewardsSignal(),
      challenges: this.challengesSignal()
    };
    
    localStorage.setItem('gamification_progress', JSON.stringify(data));
  }

  // Charger la progression
  private loadProgress() {
    const saved = localStorage.getItem('gamification_progress');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        this.xpSignal.set(data.xp || 0);
        this.levelSignal.set(data.level || 1);
        this.totalTasksCompletedSignal.set(data.totalTasksCompleted || 0);
        this.totalHighPriorityCompletedSignal.set(data.totalHighPriorityCompleted || 0);
        this.streakSignal.set(data.streak || 0);
        this.unlockedBadgesSignal.set(data.unlockedBadges || []);
        this.recentRewardsSignal.set(data.recentRewards || []);
        if (data.challenges) {
          this.challengesSignal.set(data.challenges);
        }
      } catch (e) {
        console.error('Failed to load gamification progress', e);
      }
    }
  }

  // Reset (pour debug)
  resetProgress() {
    this.xpSignal.set(0);
    this.levelSignal.set(1);
    this.totalTasksCompletedSignal.set(0);
    this.totalHighPriorityCompletedSignal.set(0);
    this.streakSignal.set(0);
    this.unlockedBadgesSignal.set([]);
    this.recentRewardsSignal.set([]);
    this.generateWeeklyChallenges();
    localStorage.removeItem('gamification_progress');
  }
}
