import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeService, Theme } from '../services/theme';

@Component({
  selector: 'app-theme-selector',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="relative">
      <button
        (click)="toggleDropdown()"
        class="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 hover:border-purple-500 transition-all text-white"
        title="Changer de thème">
        <span class="text-2xl">🎨</span>
        <span class="text-sm hidden md:block">Thème</span>
      </button>

      @if (isOpen) {
        <!-- Overlay pour fermer au clic -->
        <div 
          class="fixed inset-0 z-40"
          (click)="isOpen = false">
        </div>

        <!-- Dropdown -->
        <div class="absolute right-0 mt-2 w-80 bg-gray-800 border border-gray-700 rounded-xl shadow-2xl z-50 overflow-hidden">
          <div class="p-4 border-b border-gray-700">
            <h3 class="text-lg font-bold text-white flex items-center gap-2">
              🎨 Choisis ton thème
            </h3>
            <p class="text-xs text-gray-400 mt-1">Personnalise l'apparence de ton planner</p>
          </div>

          <div class="max-h-[500px] overflow-y-auto p-2">
            @for (theme of themes; track $index) {
              <button
                (click)="selectTheme(theme.id)"
                [class]="theme.id === themeService.currentTheme().id 
                  ? 'w-full p-4 mb-2 rounded-lg bg-gray-700 border-2 transition-all hover:scale-[1.02]'
                  : 'w-full p-4 mb-2 rounded-lg bg-gray-800/50 border-2 border-transparent hover:border-gray-600 transition-all hover:scale-[1.02]'"
                [style.border-color]="theme.id === themeService.currentTheme().id ? theme.colors.accentPrimary : ''">
                
                <div class="flex items-start gap-3 text-left">
                  <span class="text-4xl">{{ theme.icon }}</span>
                  <div class="flex-1">
                    <div class="flex items-center justify-between mb-1">
                      <h4 class="text-sm font-semibold text-white">{{ theme.name }}</h4>
                      @if (theme.id === themeService.currentTheme().id) {
                        <span class="px-2 py-0.5 text-xs rounded-full bg-purple-500 text-white">Actif</span>
                      }
                    </div>
                    <p class="text-xs text-gray-400 mb-3">{{ theme.description }}</p>
                    
                    <!-- Palette de couleurs -->
                    <div class="flex gap-1">
                      <div 
                        class="w-8 h-8 rounded border border-gray-600"
                        [style.background]="'linear-gradient(135deg, ' + theme.colors.gradientFrom + ' 0%, ' + theme.colors.gradientTo + ' 100%)'">
                      </div>
                      <div 
                        class="w-8 h-8 rounded border border-gray-600"
                        [style.background-color]="theme.colors.bgSecondary">
                      </div>
                      <div 
                        class="w-8 h-8 rounded border border-gray-600"
                        [style.background-color]="theme.colors.accentPrimary">
                      </div>
                    </div>
                  </div>
                </div>
              </button>
            }
          </div>

          <div class="p-3 bg-gray-900/50 border-t border-gray-700">
            <p class="text-xs text-gray-500 text-center">
              💡 Ton choix est sauvegardé automatiquement
            </p>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class ThemeSelectorComponent {
  isOpen = false;
  themes: Theme[];

  constructor(public themeService: ThemeService) {
    this.themes = themeService.getThemes();
  }

  toggleDropdown(): void {
    this.isOpen = !this.isOpen;
  }

  selectTheme(themeId: string): void {
    this.themeService.selectTheme(themeId);
    this.isOpen = false;
  }
}
