import { Component, signal, computed, NgZone } from '@angular/core';
import { RouterOutlet, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService, Task } from './services/task';
import { FolderService } from './folders/folder.service';
import { SpotifyService } from './services/spotify';
import { GamificationService } from './services/gamification';
import { NotificationService } from './services/notification';
import { ThemeService } from './services/theme';
import { ThemeSelectorComponent } from './header/theme-selector.component';


interface CalendarDay {
  day: number;
  date: string;
  isCurrentMonth: boolean;
  isToday: boolean;
  tasks: Task[];
}

interface Category {
  name: string;
  color: string;
  label: string;
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule, FormsModule, ThemeSelectorComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('planner-app');
  
  constructor(
    public taskService: TaskService,
    public folderService: FolderService,
    public spotifyService: SpotifyService,
    public gamificationService: GamificationService,
    public notificationService: NotificationService,
    private router: Router,
    private ngZone: NgZone,
    private themeService: ThemeService
  ) {
    this.updateCalendar();
    
    // Listen for custom events from child components
    window.addEventListener('openTaskModal', (event: any) => {
      this.ngZone.run(() => {
        const detail = event.detail;
        if (detail && detail.id) {
          // Edit existing task
          this.editTask(detail);
        } else if (detail && detail.date) {
          // New task with pre-filled date
          this.newTask.date = detail.date;
          this.showModal = true;
          this.isEditMode = false;
        } else {
          // New task
          this.showModal = true;
          this.isEditMode = false;
        }
      });
    });
    
    window.addEventListener('openProjectModal', (event: any) => {
      this.ngZone.run(() => {
        const detail = event.detail;
        if (detail && detail.id) {
          // Edit existing project
          this.editProject(detail.id);
        } else {
          // New project
          this.openProjectModal();
        }
      });
    });
  }

  // Modal state
  showModal = false;
  showAddCategory = false;
  showCategoryManager = false;
  showDayOptions = false;
  isEditMode = false;
  editingTaskId: number | null = null;
  newCategoryName = '';
  newCategoryColor = '#8b5cf6';
  selectedCategory: string | null = null;
  
  // Project modal state
  showProjectModal = false;
  isEditingProject = false;
  editingProjectId: number | null = null;
  newProject: { name: string; description: string; color: string; members: string[] } = {
    name: '',
    description: '',
    color: '#a855f7',
    members: []
  };
  newMemberInput = '';
  
  // Filter and sort state
  sortColumn: 'name' | 'category' | 'date' | 'time' | 'priority' | null = null;
  sortDirection: 'asc' | 'desc' = 'asc';
  searchText = '';
  
  // Column resize state
  private resizing = false;
  private resizeColumn = 0;
  private startX = 0;
  private startWidth = 0;
  
  startResize(event: MouseEvent, colIndex: number) {
    event.preventDefault();
    this.resizing = true;
    this.resizeColumn = colIndex;
    this.startX = event.pageX;
    
    // Get current width
    const grids = document.querySelectorAll('.task-grid');
    const firstGrid = grids[0] as HTMLElement;
    const style = window.getComputedStyle(firstGrid);
    const cols = style.gridTemplateColumns.split(' ');
    this.startWidth = parseFloat(cols[colIndex]);
    
    // Add global listeners
    const onMouseMove = (e: MouseEvent) => this.onResize(e);
    const onMouseUp = () => {
      this.resizing = false;
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
    
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  }
  
  private onResize(event: MouseEvent) {
    if (!this.resizing) return;
    
    const diff = event.pageX - this.startX;
    const newWidth = Math.max(50, this.startWidth + diff);
    
    // Update all grids
    const grids = document.querySelectorAll('.task-grid');
    grids.forEach(grid => {
      const currentCols = window.getComputedStyle(grid as HTMLElement).gridTemplateColumns.split(' ');
      currentCols[this.resizeColumn] = `${newWidth}px`;
      (grid as HTMLElement).style.gridTemplateColumns = currentCols.join(' ');
    });
  }
  
  categories: Category[] = [
    { name: 'Work', color: '#3b82f6', label: 'Travail' },
    { name: 'Life', color: '#ec4899', label: 'Vie' },
    { name: 'Health', color: '#10b981', label: 'Santé' },
    { name: 'Personal', color: '#8b5cf6', label: 'Personnel' }
  ];
  
  selectedDay: string | null = null;
  selectedDayDate: Date | null = null;
  
  newTask: Partial<Task> = {
    name: '',
    category: 'Work',
    date: '',
    time: '',
    priority: '',
    completed: false,
    projectId: undefined,
    folderId: undefined,
    isMultiDay: false,
    endDate: undefined,
    endTime: undefined
  };

  // Calendar state
  currentDate = new Date();
  currentYear = this.currentDate.getFullYear();
  currentMonth = this.currentDate.getMonth();
  currentMonthName = this.getMonthName(this.currentMonth);
  calendarDays: CalendarDay[] = [];

  // Computed tasks
  get todayTasks() {
    const tasks = this.taskService.getTodayTasks();
    return this.selectedCategory ? tasks.filter(t => t.category === this.selectedCategory) : tasks;
  }

  get tomorrowTasks() {
    const tasks = this.taskService.getTomorrowTasks();
    return this.selectedCategory ? tasks.filter(t => t.category === this.selectedCategory) : tasks;
  }

  get next7DaysTasks() {
    const tasks = this.taskService.getNext7DaysTasks();
    return this.selectedCategory ? tasks.filter(t => t.category === this.selectedCategory) : tasks;
  }
  
  filterByCategory(categoryName: string) {
    this.selectedCategory = this.selectedCategory === categoryName ? null : categoryName;
    this.updateCalendar();
  }
  
  sortByColumn(column: 'name' | 'category' | 'date' | 'time' | 'priority') {
    if (this.sortColumn === column) {
      // Toggle direction if clicking the same column
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      // New column, default to ascending
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
  }
  
  get filteredTasks() {
    let tasks = this.taskService.tasks();
    
    // Filter by category
    if (this.selectedCategory) {
      tasks = tasks.filter(t => t.category === this.selectedCategory);
    }
    
    // Filter by search text
    if (this.searchText.trim()) {
      const search = this.searchText.toLowerCase();
      tasks = tasks.filter(t => 
        t.name.toLowerCase().includes(search) ||
        t.category.toLowerCase().includes(search) ||
        this.getCategoryLabel(t.category).toLowerCase().includes(search)
      );
    }
    
    // Sort by column
    if (this.sortColumn) {
      tasks = [...tasks].sort((a, b) => {
        let valueA: any;
        let valueB: any;
        
        switch (this.sortColumn) {
          case 'name':
            valueA = a.name.toLowerCase();
            valueB = b.name.toLowerCase();
            break;
          case 'category':
            valueA = this.getCategoryLabel(a.category).toLowerCase();
            valueB = this.getCategoryLabel(b.category).toLowerCase();
            break;
          case 'date':
            valueA = new Date(a.date).getTime();
            valueB = new Date(b.date).getTime();
            break;
          case 'time':
            valueA = a.time || '99:99'; // Empty times go last
            valueB = b.time || '99:99';
            break;
          case 'priority':
            const priorityOrder = { 'High': 0, 'Medium': 1, 'Low': 2, '': 3 };
            valueA = priorityOrder[a.priority as keyof typeof priorityOrder] ?? 3;
            valueB = priorityOrder[b.priority as keyof typeof priorityOrder] ?? 3;
            break;
        }
        
        if (valueA < valueB) return this.sortDirection === 'asc' ? -1 : 1;
        if (valueA > valueB) return this.sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }
    
    return tasks;
  }

  // Date formatting
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const months = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin',
                    'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  }

  getMonthName(month: number): string {
    const months = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin',
                    'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    return months[month];
  }

  formatDateShort(dateString: string): string {
    const date = new Date(dateString);
    const months = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
  }

  getCategoryLabel(category: string): string {
    const cat = this.categories.find(c => c.name === category);
    return cat ? cat.label : category;
  }
  
  toggleTaskAndRefresh(taskId: number) {
    const task = this.taskService.tasks().find(t => t.id === taskId);
    if (task) {
      const wasCompleted = task.completed;
      this.taskService.toggleTask(taskId);
      
      // Si la tâche vient d'être complétée
      if (!wasCompleted && !task.completed) {
        this.notificationService.createAchievementNotification(
          '✅ Tâche complétée',
          `${task.name} a été marquée comme terminée`
        );
      }
    }
    this.updateCalendar();
  }
  
  deleteTaskAndRefresh(taskId: number) {
    this.taskService.deleteTask(taskId);
    this.updateCalendar();
  }

  // Task management
  saveTask(event: Event) {
    event.preventDefault();
    if (this.newTask.name && this.newTask.category && this.newTask.date) {
      if (this.isEditMode && this.editingTaskId !== null) {
        // Mode édition
        const currentTasks = this.taskService.tasks();
        const updatedTasks = currentTasks.map(t => t.id === this.editingTaskId ? {
          ...t,
          name: this.newTask.name!,
          category: this.newTask.category as any,
          date: this.newTask.date!,
          time: this.newTask.time,
          priority: this.newTask.priority as any || '',
          projectId: this.newTask.projectId,
          folderId: this.newTask.folderId,
          isMultiDay: this.newTask.isMultiDay || false,
          endDate: this.newTask.endDate,
          endTime: this.newTask.endTime
        } : t);
        (this.taskService as any).tasksSignal.set(updatedTasks);
        this.isEditMode = false;
        this.editingTaskId = null;
      } else {
        // Mode création
        this.taskService.addTask({
          name: this.newTask.name,
          category: this.newTask.category as any,
          date: this.newTask.date,
          time: this.newTask.time,
          priority: this.newTask.priority as any || '',
          completed: false,
          projectId: this.newTask.projectId,
          folderId: this.newTask.folderId,
          isMultiDay: this.newTask.isMultiDay || false,
          endDate: this.newTask.endDate,
          endTime: this.newTask.endTime
        });
      }
      this.showModal = false;
      this.newTask = {
        name: '',
        category: 'Work',
        date: '',
        time: '',
        priority: '',
        completed: false,
        projectId: undefined,
        folderId: undefined,
        isMultiDay: false,
        endDate: undefined,
        endTime: undefined
      };
      this.updateCalendar();
    }
  }
  
  editTask(task: Task) {
    this.isEditMode = true;
    this.editingTaskId = task.id;
    this.newTask = {
      name: task.name,
      category: task.category,
      date: task.date,
      time: task.time,
      priority: task.priority,
      completed: task.completed,
      projectId: task.projectId,
      folderId: task.folderId,
      isMultiDay: task.isMultiDay || false,
      endDate: task.endDate,
      endTime: task.endTime
    };
    this.showModal = true;
  }

  addCustomCategory() {
    if (this.newCategoryName.trim() && !this.categories.find(c => c.name === this.newCategoryName.trim())) {
      this.categories.push({
        name: this.newCategoryName.trim(),
        color: this.newCategoryColor,
        label: this.newCategoryName.trim()
      });
      this.newCategoryName = '';
      this.newCategoryColor = '#8b5cf6';
      this.showAddCategory = false;
    }
  }
  
  updateCategory(category: Category, newName: string, newColor: string) {
    const cat = this.categories.find(c => c.name === category.name);
    if (cat) {
      cat.label = newName;
      cat.color = newColor;
    }
  }
  
  deleteCategory(categoryName: string) {
    this.categories = this.categories.filter(c => c.name !== categoryName);
  }
  
  getCategoryColor(categoryName: string): string {
    const cat = this.categories.find(c => c.name === categoryName);
    return cat ? cat.color : '#8b5cf6';
  }
  
  getTaskCountForCategory(categoryName: string): number {
    return this.taskService.tasks().filter(t => t.category === categoryName).length;
  }
  
  selectDay(day: CalendarDay) {
    this.selectedDay = day.date;
    this.selectedDayDate = new Date(day.date);
  }
  
  onDayDoubleClick(day: CalendarDay) {
    this.selectedDay = day.date;
    this.selectedDayDate = new Date(day.date);
    this.newTask.date = day.date;
    this.showModal = true;
  }
  
  getTasksForSelectedDay(): Task[] {
    if (!this.selectedDay) return [];
    return this.taskService.getTasksByDate(this.selectedDay).sort((a, b) => {
      const timeA = a.time || '00:00';
      const timeB = b.time || '00:00';
      return timeA.localeCompare(timeB);
    });
  }
  
  getHourlySchedule(): { hour: string, tasks: Task[] }[] {
    const schedule: { hour: string, tasks: Task[] }[] = [];
    const tasks = this.getTasksForSelectedDay();
    
    for (let i = 0; i < 24; i++) {
      const hour = i.toString().padStart(2, '0') + ':00';
      const hourTasks = tasks.filter(t => t.time && t.time.startsWith(hour.substring(0, 2)));
      if (hourTasks.length > 0) {
        schedule.push({ hour, tasks: hourTasks });
      }
    }
    
    return schedule;
  }

  // Calendar navigation
  previousMonth() {
    this.currentMonth--;
    if (this.currentMonth < 0) {
      this.currentMonth = 11;
      this.currentYear--;
    }
    this.currentDate = new Date(this.currentYear, this.currentMonth, 1);
    this.currentMonthName = this.getMonthName(this.currentMonth);
    this.updateCalendar();
  }

  nextMonth() {
    this.currentMonth++;
    if (this.currentMonth > 11) {
      this.currentMonth = 0;
      this.currentYear++;
    }
    this.currentDate = new Date(this.currentYear, this.currentMonth, 1);
    this.currentMonthName = this.getMonthName(this.currentMonth);
    this.updateCalendar();
  }

  goToToday() {
    this.currentDate = new Date();
    this.currentYear = this.currentDate.getFullYear();
    this.currentMonth = this.currentDate.getMonth();
    this.currentMonthName = this.getMonthName(this.currentMonth);
    this.updateCalendar();
  }

  updateCalendar() {
    this.calendarDays = [];
    const firstDay = new Date(this.currentYear, this.currentMonth, 1);
    const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
    const prevLastDay = new Date(this.currentYear, this.currentMonth, 0);
    
    // Adjust for Monday as first day (0 = Sunday, 1 = Monday)
    let firstDayIndex = firstDay.getDay();
    firstDayIndex = firstDayIndex === 0 ? 6 : firstDayIndex - 1; // Convert to Monday-based (0 = Monday)
    
    const lastDateOfMonth = lastDay.getDate();
    const prevLastDate = prevLastDay.getDate();
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Previous month days
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const day = prevLastDate - i;
      const date = new Date(this.currentYear, this.currentMonth - 1, day);
      const dateString = this.formatDateString(date);
      this.calendarDays.push({
        day,
        date: dateString,
        isCurrentMonth: false,
        isToday: false,
        tasks: this.taskService.getTasksByDate(dateString)
      });
    }
    
    // Current month days
    for (let i = 1; i <= lastDateOfMonth; i++) {
      const date = new Date(this.currentYear, this.currentMonth, i);
      const dateString = this.formatDateString(date);
      const isToday = date.getTime() === today.getTime();
      let dayTasks = this.taskService.getTasksByDate(dateString);
      
      // Appliquer le filtre de catégorie
      if (this.selectedCategory) {
        dayTasks = dayTasks.filter(t => t.category === this.selectedCategory);
      }
      
      this.calendarDays.push({
        day: i,
        date: dateString,
        isCurrentMonth: true,
        isToday,
        tasks: dayTasks
      });
    }
    
    // Next month days to fill grid
    const remainingCells = 42 - this.calendarDays.length;
    for (let i = 1; i <= remainingCells; i++) {
      const date = new Date(this.currentYear, this.currentMonth + 1, i);
      const dateString = this.formatDateString(date);
      this.calendarDays.push({
        day: i,
        date: dateString,
        isCurrentMonth: false,
        isToday: false,
        tasks: this.taskService.getTasksByDate(dateString)
      });
    }
  }

  formatDateString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // 📁 PROJECT MANAGEMENT
  openProjectModal() {
    this.isEditingProject = false;
    this.editingProjectId = null;
    this.newProject = {
      name: '',
      description: '',
      color: '#a855f7',
      members: []
    };
    this.newMemberInput = '';
    this.showProjectModal = true;
  }

  editProject(projectId: number) {
    const project = this.taskService.projects().find(p => p.id === projectId);
    if (project) {
      this.isEditingProject = true;
      this.editingProjectId = projectId;
      this.newProject = {
        name: project.name,
        description: project.description,
        color: project.color,
        members: [...project.members]
      };
      this.newMemberInput = '';
      this.showProjectModal = true;
    }
  }

  saveProject(event: Event) {
    event.preventDefault();
    if (this.newProject.name.trim()) {
      if (this.isEditingProject && this.editingProjectId !== null) {
        // Mode édition
        this.taskService.updateProject(this.editingProjectId, {
          name: this.newProject.name,
          description: this.newProject.description,
          color: this.newProject.color,
          members: this.newProject.members
        });
      } else {
        // Mode création
        this.taskService.addProject({
          name: this.newProject.name,
          description: this.newProject.description,
          color: this.newProject.color,
          members: this.newProject.members
        });
      }
      this.closeProjectModal();
    }
  }

  closeProjectModal() {
    this.showProjectModal = false;
    this.isEditingProject = false;
    this.editingProjectId = null;
    this.newProject = {
      name: '',
      description: '',
      color: '#a855f7',
      members: []
    };
    this.newMemberInput = '';
  }

  deleteProject(projectId: number) {
    if (confirm('Supprimer ce projet ? Les tâches ne seront pas supprimées.')) {
      this.taskService.deleteProject(projectId);
    }
  }

  addMember() {
    if (this.newMemberInput.trim() && !this.newProject.members.includes(this.newMemberInput.trim())) {
      this.newProject.members.push(this.newMemberInput.trim());
      this.newMemberInput = '';
    }
  }

  removeMember(member: string) {
    this.newProject.members = this.newProject.members.filter(m => m !== member);
  }

  isProjectActive(projectId: number): boolean {
    return this.router.url.includes(`/project/${projectId}`);
  }

  // Ajouter un nouveau projet
  addNewProject() {
    const newProject = {
      name: this.newProject.name,
      description: this.newProject.description,
      color: this.newProject.color,
      members: this.newProject.members
    };

    this.taskService.addProject(newProject);
    this.showProjectModal = false;
    this.newProject = { name: '', description: '', color: '#000000', members: [] };
  }
}
