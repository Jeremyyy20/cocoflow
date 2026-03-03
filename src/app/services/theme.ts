import { Injectable, signal, effect } from '@angular/core';

export interface Theme {
  id: string;
  name: string;
  description: string;
  icon: string;
  colors: {
    // Background
    bgPrimary: string;
    bgSecondary: string;
    bgTertiary: string;
    
    // Accents
    accentPrimary: string;
    accentSecondary: string;
    
    // Text
    textPrimary: string;
    textSecondary: string;
    textTertiary: string;
    
    // Borders
    border: string;
    borderHover: string;
    
    // Gradients
    gradientFrom: string;
    gradientTo: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  // Thèmes prédéfinis
  private readonly themes: Theme[] = [
    {
      id: 'default',
      name: 'Violet Vibrant',
      description: 'Thème par défaut avec violet et rose',
      icon: '💜',
      colors: {
        bgPrimary: '#111827',
        bgSecondary: '#1f2937',
        bgTertiary: '#374151',
        accentPrimary: '#8b5cf6',
        accentSecondary: '#ec4899',
        textPrimary: '#ffffff',
        textSecondary: '#d1d5db',
        textTertiary: '#9ca3af',
        border: '#374151',
        borderHover: '#8b5cf6',
        gradientFrom: '#8b5cf6',
        gradientTo: '#ec4899'
      }
    },
    {
      id: 'gaming',
      name: 'Gaming Néon',
      description: 'Style cyberpunk avec néons vifs',
      icon: '🎮',
      colors: {
        bgPrimary: '#0a0e1a',
        bgSecondary: '#131b2e',
        bgTertiary: '#1e2942',
        accentPrimary: '#00ff88',
        accentSecondary: '#00d4ff',
        textPrimary: '#ffffff',
        textSecondary: '#c7d2fe',
        textTertiary: '#94a3b8',
        border: '#1e293b',
        borderHover: '#00ff88',
        gradientFrom: '#00ff88',
        gradientTo: '#00d4ff'
      }
    },
    {
      id: 'zen',
      name: 'Zen Apaisant',
      description: 'Couleurs douces et reposantes',
      icon: '🌸',
      colors: {
        bgPrimary: '#0f1419',
        bgSecondary: '#1a2332',
        bgTertiary: '#2d3748',
        accentPrimary: '#81e6d9',
        accentSecondary: '#b794f6',
        textPrimary: '#f7fafc',
        textSecondary: '#e2e8f0',
        textTertiary: '#cbd5e0',
        border: '#2d3748',
        borderHover: '#81e6d9',
        gradientFrom: '#81e6d9',
        gradientTo: '#b794f6'
      }
    },
    {
      id: 'sunset',
      name: 'Sunset Chaleureux',
      description: 'Tons chauds de coucher de soleil',
      icon: '🌅',
      colors: {
        bgPrimary: '#1a1412',
        bgSecondary: '#2d1f1a',
        bgTertiary: '#3e2c24',
        accentPrimary: '#ff6b35',
        accentSecondary: '#f7b731',
        textPrimary: '#fef3e2',
        textSecondary: '#f5e6d3',
        textTertiary: '#d4c5b9',
        border: '#3e2c24',
        borderHover: '#ff6b35',
        gradientFrom: '#ff6b35',
        gradientTo: '#f7b731'
      }
    },
    {
      id: 'ocean',
      name: 'Océan Profond',
      description: 'Bleu profond et apaisant',
      icon: '🌊',
      colors: {
        bgPrimary: '#0a1929',
        bgSecondary: '#132f4c',
        bgTertiary: '#1e4976',
        accentPrimary: '#3b82f6',
        accentSecondary: '#06b6d4',
        textPrimary: '#ffffff',
        textSecondary: '#e0f2fe',
        textTertiary: '#bae6fd',
        border: '#1e4976',
        borderHover: '#3b82f6',
        gradientFrom: '#3b82f6',
        gradientTo: '#06b6d4'
      }
    },
    {
      id: 'forest',
      name: 'Forêt Mystique',
      description: 'Vert naturel et terre',
      icon: '🌲',
      colors: {
        bgPrimary: '#0f1810',
        bgSecondary: '#1a2820',
        bgTertiary: '#253830',
        accentPrimary: '#10b981',
        accentSecondary: '#34d399',
        textPrimary: '#f0fdf4',
        textSecondary: '#d1fae5',
        textTertiary: '#a7f3d0',
        border: '#253830',
        borderHover: '#10b981',
        gradientFrom: '#10b981',
        gradientTo: '#34d399'
      }
    },
    {
      id: 'mono',
      name: 'Monochrome Élégant',
      description: 'Noir et blanc minimaliste',
      icon: '⚫',
      colors: {
        bgPrimary: '#000000',
        bgSecondary: '#1a1a1a',
        bgTertiary: '#2a2a2a',
        accentPrimary: '#ffffff',
        accentSecondary: '#e5e5e5',
        textPrimary: '#ffffff',
        textSecondary: '#d4d4d4',
        textTertiary: '#a3a3a3',
        border: '#2a2a2a',
        borderHover: '#ffffff',
        gradientFrom: '#ffffff',
        gradientTo: '#a3a3a3'
      }
    }
  ];

  // Signal pour le thème actuel
  currentTheme = signal<Theme>(this.themes[0]);

  constructor() {
    // Charger le thème depuis localStorage au démarrage
    const savedThemeId = localStorage.getItem('selectedTheme');
    if (savedThemeId) {
      const theme = this.themes.find(t => t.id === savedThemeId);
      if (theme) {
        this.currentTheme.set(theme);
      }
    }

    // Appliquer le thème à chaque changement
    effect(() => {
      this.applyTheme(this.currentTheme());
    });
  }

  getThemes(): Theme[] {
    return this.themes;
  }

  selectTheme(themeId: string): void {
    const theme = this.themes.find(t => t.id === themeId);
    if (theme) {
      this.currentTheme.set(theme);
      localStorage.setItem('selectedTheme', themeId);
    }
  }

  private applyTheme(theme: Theme): void {
    const root = document.documentElement;
    
    // Appliquer les variables CSS
    root.style.setProperty('--bg-primary', theme.colors.bgPrimary);
    root.style.setProperty('--bg-secondary', theme.colors.bgSecondary);
    root.style.setProperty('--bg-tertiary', theme.colors.bgTertiary);
    
    root.style.setProperty('--accent-primary', theme.colors.accentPrimary);
    root.style.setProperty('--accent-secondary', theme.colors.accentSecondary);
    
    root.style.setProperty('--text-primary', theme.colors.textPrimary);
    root.style.setProperty('--text-secondary', theme.colors.textSecondary);
    root.style.setProperty('--text-tertiary', theme.colors.textTertiary);
    
    root.style.setProperty('--border', theme.colors.border);
    root.style.setProperty('--border-hover', theme.colors.borderHover);
    
    root.style.setProperty('--gradient-from', theme.colors.gradientFrom);
    root.style.setProperty('--gradient-to', theme.colors.gradientTo);
  }
}
