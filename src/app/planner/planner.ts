import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { TaskService, Task } from '../services/task';
import { FolderService } from '../folders/folder.service';
import { RecurringTaskService } from '../recurring-tasks/recurring-task.service';
import { SpotifyService } from '../services/spotify';
import { GamificationService } from '../services/gamification';
import { NotificationService } from '../services/notification';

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
  selector: 'app-planner',
  imports: [CommonModule, FormsModule],
  templateUrl: './planner.html',
  styleUrl: './planner.css',
})
export class PlannerComponent implements OnInit {
  
  constructor(
    public taskService: TaskService,
    public folderService: FolderService,
    public recurringTaskService: RecurringTaskService,
    public spotifyService: SpotifyService,
    public gamificationService: GamificationService,
    public notificationService: NotificationService,
    private route: ActivatedRoute
  ) {
    this.updateCalendar();
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      const projectId = params['id'];
      if (projectId) {
        this.selectedProjectId = parseInt(projectId);
      }
    });
  }

  selectedProjectId: number | null = null;
  sortColumn: 'name' | 'category' | 'date' | 'time' | 'priority' | null = null;
  sortDirection: 'asc' | 'desc' = 'asc';
  searchText = '';
  selectedCategory: string | null = null;
  showModal = false;
  showCategoryManager = false;
  
  private resizing = false;
  private resizeColumn = 0;
  private startX = 0;
  private startWidth = 0;
  
  startResize(event: MouseEvent, colIndex: number) {
    event.preventDefault();
    this.resizing = true;
    this.resizeColumn = colIndex;
    this.startX = event.pageX;
    
    const grids = document.querySelectorAll('.task-grid');
    const firstGrid = grids[0] as HTMLElement;
    const style = window.getComputedStyle(firstGrid);
    const cols = style.gridTemplateColumns.split(' ');
    this.startWidth = parseFloat(cols[colIndex]);
    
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
  currentDate = new Date();
  currentYear = this.currentDate.getFullYear();
  currentMonth = this.currentDate.getMonth();
  currentMonthName = this.getMonthName(this.currentMonth);
  calendarDays: CalendarDay[] = [];

  get todayTasks() {
    let tasks = this.taskService.getTodayTasks();
    if (this.selectedProjectId) {
      tasks = tasks.filter(t => t.projectId === this.selectedProjectId);
    }
    return this.selectedCategory ? tasks.filter(t => t.category === this.selectedCategory) : tasks;
  }

  get tomorrowTasks() {
    let tasks = this.taskService.getTomorrowTasks();
    if (this.selectedProjectId) {
      tasks = tasks.filter(t => t.projectId === this.selectedProjectId);
    }
    return this.selectedCategory ? tasks.filter(t => t.category === this.selectedCategory) : tasks;
  }

  get next7DaysTasks() {
    let tasks = this.taskService.getNext7DaysTasks();
    if (this.selectedProjectId) {
      tasks = tasks.filter(t => t.projectId === this.selectedProjectId);
    }
    return this.selectedCategory ? tasks.filter(t => t.category === this.selectedCategory) : tasks;
  }
  
  filterByCategory(categoryName: string) {
    this.selectedCategory = this.selectedCategory === categoryName ? null : categoryName;
    this.updateCalendar();
  }
  
  sortByColumn(column: 'name' | 'category' | 'date' | 'time' | 'priority') {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
  }
  
  get filteredTasks() {
    let tasks = this.taskService.tasks();
    
    if (this.selectedProjectId) {
      tasks = tasks.filter(t => t.projectId === this.selectedProjectId);
    }
    
    if (this.selectedCategory) {
      tasks = tasks.filter(t => t.category === this.selectedCategory);
    }
    
    if (this.searchText.trim()) {
      const search = this.searchText.toLowerCase();
      tasks = tasks.filter(t => 
        t.name.toLowerCase().includes(search) ||
        t.category.toLowerCase().includes(search) ||
        this.getCategoryLabel(t.category).toLowerCase().includes(search)
      );
    }
    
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
            valueA = a.time || '99:99';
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

  editTask(task: Task) {
    window.dispatchEvent(new CustomEvent('openTaskModal', { detail: task }));
  }

  openNewTaskModal() {
    window.dispatchEvent(new CustomEvent('openTaskModal', { detail: null }));
  }

  openProjectModal() {
    window.dispatchEvent(new CustomEvent('openProjectModal', { detail: null }));
  }

  editProject(projectId: number) {
    const project = this.taskService.projects().find(p => p.id === projectId);
    if (project) {
      window.dispatchEvent(new CustomEvent('openProjectModal', { detail: project }));
    }
  }

  deleteProject(projectId: number) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce projet ? Toutes les tâches associées seront également supprimées.')) {
      this.taskService.deleteProject(projectId);
    }
  }

  getCategoryColor(categoryName: string): string {
    const cat = this.categories.find(c => c.name === categoryName);
    return cat ? cat.color : '#8b5cf6';
  }

  getFolderName(folderId: string | undefined): string {
    if (!folderId) return '';
    const folder = this.folderService.getById(folderId);
    return folder ? `${folder.icon} ${folder.name}` : '';
  }
  
  selectDay(day: CalendarDay) {
    this.selectedDay = day.date;
    this.selectedDayDate = new Date(day.date);
  }
  
  onDayDoubleClick(day: CalendarDay) {
    this.selectedDay = day.date;
    this.selectedDayDate = new Date(day.date);
    window.dispatchEvent(new CustomEvent('openTaskModal', { detail: { date: day.date } }));
  }
  
  getTasksForSelectedDay(): Task[] {
    if (!this.selectedDay) return [];
    let tasks = this.taskService.getTasksByDate(this.selectedDay);
    if (this.selectedProjectId) {
      tasks = tasks.filter(t => t.projectId === this.selectedProjectId);
    }
    return tasks.sort((a, b) => {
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
    
    let firstDayIndex = firstDay.getDay();
    firstDayIndex = firstDayIndex === 0 ? 6 : firstDayIndex - 1;
    
    const lastDateOfMonth = lastDay.getDate();
    const prevLastDate = prevLastDay.getDate();
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const day = prevLastDate - i;
      const date = new Date(this.currentYear, this.currentMonth - 1, day);
      const dateString = this.formatDateString(date);
      this.calendarDays.push({
        day,
        date: dateString,
        isCurrentMonth: false,
        isToday: false,
        tasks: this.getFilteredTasksForDate(dateString)
      });
    }
    
    for (let i = 1; i <= lastDateOfMonth; i++) {
      const date = new Date(this.currentYear, this.currentMonth, i);
      const dateString = this.formatDateString(date);
      const isToday = date.getTime() === today.getTime();
      
      this.calendarDays.push({
        day: i,
        date: dateString,
        isCurrentMonth: true,
        isToday,
        tasks: this.getFilteredTasksForDate(dateString)
      });
    }
    
    const remainingCells = 42 - this.calendarDays.length;
    for (let i = 1; i <= remainingCells; i++) {
      const date = new Date(this.currentYear, this.currentMonth + 1, i);
      const dateString = this.formatDateString(date);
      this.calendarDays.push({
        day: i,
        date: dateString,
        isCurrentMonth: false,
        isToday: false,
        tasks: this.getFilteredTasksForDate(dateString)
      });
    }
  }

  private getFilteredTasksForDate(dateString: string): Task[] {
    let dayTasks = this.taskService.getTasksByDate(dateString);
    
    // Add recurring tasks as virtual tasks
    const date = new Date(dateString);
    const recurringTasks = this.recurringTaskService.getTasksForDate(date);
    const virtualTasks: Task[] = recurringTasks.map(rt => ({
      id: -1, // Virtual ID (negative to differentiate)
      name: `🔄 ${rt.title}`,
      category: 'Work' as any,
      date: dateString,
      time: '',
      priority: '' as any,
      completed: false,
      projectId: undefined,
      folderId: undefined
    }));
    
    dayTasks = [...dayTasks, ...virtualTasks];
    
    if (this.selectedProjectId) {
      dayTasks = dayTasks.filter(t => t.projectId === this.selectedProjectId);
    }
    
    if (this.selectedCategory) {
      dayTasks = dayTasks.filter(t => t.category === this.selectedCategory);
    }
    
    return dayTasks;
  }

  formatDateString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // Getters for template expressions
  get currentProjectName(): string {
    if (!this.selectedProjectId) return '';
    const project = this.taskService.projects().find(p => p.id === this.selectedProjectId);
    return project?.name || '';
  }

  get completedTasksCount(): number {
    return this.filteredTasks.filter(t => t.completed).length;
  }
}

