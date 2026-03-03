import { Injectable, signal } from '@angular/core';
import { TaskService, Task } from './task';

export interface ExportFormat {
  format: 'json' | 'csv' | 'ical' | 'excel';
  label: string;
  icon: string;
}

export interface IntegrationConfig {
  googleCalendar: boolean;
  outlook: boolean;
  notion: boolean;
  trello: boolean;
  discord: boolean;
  slack: boolean;
  webhookUrl?: string;
}

@Injectable({
  providedIn: 'root'
})
export class IntegrationService {
  private configSignal = signal<IntegrationConfig>({
    googleCalendar: false,
    outlook: false,
    notion: false,
    trello: false,
    discord: false,
    slack: false
  });

  config = this.configSignal.asReadonly();

  private readonly EXPORT_FORMATS: ExportFormat[] = [
    { format: 'json', label: 'JSON', icon: '📄' },
    { format: 'csv', label: 'CSV / Excel', icon: '📊' },
    { format: 'ical', label: 'iCalendar (.ics)', icon: '📅' }
  ];

  constructor(private taskService: TaskService) {
    this.loadConfig();
  }

  // 📅 EXPORT vers iCalendar (Google Calendar, Outlook, Apple Calendar)
  exportToICalendar(): string {
    const tasks = this.taskService.tasks();
    const lines: string[] = [];

    lines.push('BEGIN:VCALENDAR');
    lines.push('VERSION:2.0');
    lines.push('PRODID:-//Life Planner//Task Calendar//EN');
    lines.push('CALSCALE:GREGORIAN');
    lines.push('METHOD:PUBLISH');
    lines.push('X-WR-CALNAME:Life Planner Tasks');
    lines.push('X-WR-TIMEZONE:UTC');

    tasks.forEach(task => {
      if (task.completed) return;

      const startDate = this.formatICalDate(task.date, task.time || '09:00');
      const endDate = this.formatICalDate(task.date, task.time ? this.addHour(task.time) : '10:00');
      const created = this.formatICalDate(new Date().toISOString().split('T')[0], '00:00');

      lines.push('BEGIN:VEVENT');
      lines.push(`UID:${task.id}@life-planner.local`);
      lines.push(`DTSTAMP:${created}`);
      lines.push(`DTSTART:${startDate}`);
      lines.push(`DTEND:${endDate}`);
      lines.push(`SUMMARY:${this.escapeICalText(task.name)}`);
      lines.push(`DESCRIPTION:Category: ${task.category}\\nPriority: ${task.priority || 'None'}`);
      lines.push(`CATEGORIES:${task.category}`);
      
      if (task.priority === 'High') {
        lines.push('PRIORITY:1');
      } else if (task.priority === 'Medium') {
        lines.push('PRIORITY:5');
      } else {
        lines.push('PRIORITY:9');
      }

      lines.push('STATUS:CONFIRMED');
      lines.push('TRANSP:OPAQUE');
      lines.push('END:VEVENT');
    });

    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  }

  // Télécharger le fichier .ics
  downloadICalendar() {
    const icalData = this.exportToICalendar();
    const blob = new Blob([icalData], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `life-planner-tasks-${new Date().toISOString().split('T')[0]}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // 📊 EXPORT vers CSV (Excel, Google Sheets)
  exportToCSV(): string {
    const tasks = this.taskService.tasks();
    const lines: string[] = [];

    // Header
    lines.push('ID,Name,Category,Date,Time,Priority,Completed,Status');

    // Data
    tasks.forEach(task => {
      const row = [
        task.id.toString(),
        `"${this.escapeCSV(task.name)}"`,
        `"${task.category}"`,
        task.date,
        task.time || '',
        task.priority || 'None',
        task.completed ? 'Yes' : 'No',
        task.completed ? 'Completed' : 'Pending'
      ];
      lines.push(row.join(','));
    });

    return lines.join('\n');
  }

  // Télécharger le CSV
  downloadCSV() {
    const csvData = this.exportToCSV();
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `life-planner-tasks-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // 📄 EXPORT vers JSON
  exportToJSON(): string {
    const tasks = this.taskService.tasks();
    return JSON.stringify({
      exportDate: new Date().toISOString(),
      version: '1.0',
      tasks
    }, null, 2);
  }

  // Télécharger le JSON
  downloadJSON() {
    const jsonData = this.exportToJSON();
    const blob = new Blob([jsonData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `life-planner-tasks-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // 📥 IMPORT depuis JSON
  async importFromJSON(file: File): Promise<{ success: boolean; imported: number; errors: string[] }> {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const data = JSON.parse(content);
          
          if (!data.tasks || !Array.isArray(data.tasks)) {
            resolve({ success: false, imported: 0, errors: ['Invalid JSON format'] });
            return;
          }

          let imported = 0;
          const errors: string[] = [];

          data.tasks.forEach((task: any) => {
            try {
              // Valider la tâche
              if (task.name && task.category && task.date) {
                this.taskService.addTask({
                  name: task.name,
                  category: task.category,
                  date: task.date,
                  time: task.time,
                  priority: task.priority || '',
                  completed: task.completed || false
                });
                imported++;
              } else {
                errors.push(`Invalid task: ${task.name || 'unnamed'}`);
              }
            } catch (error) {
              errors.push(`Error importing task: ${task.name || 'unnamed'}`);
            }
          });

          resolve({ success: true, imported, errors });
        } catch (error) {
          resolve({ success: false, imported: 0, errors: ['Failed to parse JSON'] });
        }
      };
      reader.readAsText(file);
    });
  }

  // 🔗 WEBHOOKS - Envoyer vers Discord, Slack, etc.
  async sendWebhook(url: string, task: Task, action: 'created' | 'completed' | 'deleted'): Promise<boolean> {
    try {
      const payload = this.formatWebhookPayload(task, action);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      return response.ok;
    } catch (error) {
      console.error('Webhook error:', error);
      return false;
    }
  }

  // Format pour Discord/Slack
  private formatWebhookPayload(task: Task, action: string) {
    const emoji = action === 'completed' ? '✅' : action === 'created' ? '📝' : '🗑️';
    const color = task.priority === 'High' ? 15158332 : task.priority === 'Medium' ? 16776960 : 3447003;

    return {
      embeds: [{
        title: `${emoji} Task ${action}`,
        description: task.name,
        color: color,
        fields: [
          { name: 'Category', value: task.category, inline: true },
          { name: 'Priority', value: task.priority || 'None', inline: true },
          { name: 'Date', value: task.date, inline: true },
          { name: 'Time', value: task.time || 'Not set', inline: true }
        ],
        timestamp: new Date().toISOString()
      }]
    };
  }

  // 🔗 URL de partage Google Calendar
  getGoogleCalendarLink(task: Task): string {
    const baseUrl = 'https://calendar.google.com/calendar/render?action=TEMPLATE';
    const params = new URLSearchParams({
      text: task.name,
      dates: this.getGoogleCalendarDates(task),
      details: `Category: ${task.category}\nPriority: ${task.priority || 'None'}`,
      location: '',
      ctz: 'UTC'
    });
    return `${baseUrl}&${params.toString()}`;
  }

  // 🔗 URL de partage Outlook
  getOutlookCalendarLink(task: Task): string {
    const baseUrl = 'https://outlook.office.com/calendar/0/deeplink/compose';
    const params = new URLSearchParams({
      subject: task.name,
      startdt: this.formatOutlookDate(task.date, task.time || '09:00'),
      enddt: this.formatOutlookDate(task.date, task.time ? this.addHour(task.time) : '10:00'),
      body: `Category: ${task.category}\nPriority: ${task.priority || 'None'}`,
      path: '/calendar/action/compose'
    });
    return `${baseUrl}?${params.toString()}`;
  }

  // 📋 Copier au presse-papier (format Markdown pour Notion, etc.)
  async copyToClipboard(format: 'markdown' | 'plain' = 'markdown'): Promise<boolean> {
    const tasks = this.taskService.tasks();
    let text = '';

    if (format === 'markdown') {
      text = '# Life Planner Tasks\n\n';
      
      const categories = [...new Set(tasks.map(t => t.category))];
      categories.forEach(category => {
        const categoryTasks = tasks.filter(t => t.category === category);
        text += `## ${category}\n\n`;
        
        categoryTasks.forEach(task => {
          const checkbox = task.completed ? '[x]' : '[ ]';
          const priority = task.priority ? `**${task.priority}**` : '';
          text += `- ${checkbox} ${task.name} ${priority} - ${task.date}${task.time ? ` ${task.time}` : ''}\n`;
        });
        
        text += '\n';
      });
    } else {
      tasks.forEach(task => {
        const checkbox = task.completed ? '[x]' : '[ ]';
        text += `${checkbox} ${task.name} - ${task.category} - ${task.date}\n`;
      });
    }

    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      console.error('Clipboard error:', error);
      return false;
    }
  }

  // Utilitaires
  private formatICalDate(date: string, time: string): string {
    const [year, month, day] = date.split('-');
    const [hour, minute] = time.split(':');
    return `${year}${month}${day}T${hour}${minute}00Z`;
  }

  private getGoogleCalendarDates(task: Task): string {
    const date = task.date.replace(/-/g, '');
    const time = task.time ? task.time.replace(':', '') : '0900';
    const endTime = task.time ? this.addHour(task.time).replace(':', '') : '1000';
    return `${date}T${time}00/${date}T${endTime}00`;
  }

  private formatOutlookDate(date: string, time: string): string {
    return `${date}T${time}:00`;
  }

  private addHour(time: string): string {
    const [hour, minute] = time.split(':').map(Number);
    const newHour = (hour + 1) % 24;
    return `${newHour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
  }

  private escapeICalText(text: string): string {
    return text.replace(/[,;\\]/g, '\\$&').replace(/\n/g, '\\n');
  }

  private escapeCSV(text: string): string {
    return text.replace(/"/g, '""');
  }

  // Configuration
  updateConfig(config: Partial<IntegrationConfig>) {
    this.configSignal.update(current => ({ ...current, ...config }));
    this.saveConfig();
  }

  private saveConfig() {
    localStorage.setItem('integration_config', JSON.stringify(this.configSignal()));
  }

  private loadConfig() {
    const saved = localStorage.getItem('integration_config');
    if (saved) {
      try {
        const config = JSON.parse(saved);
        this.configSignal.set(config);
      } catch (e) {
        console.error('Failed to load integration config', e);
      }
    }
  }

  // Obtenir les formats d'export disponibles
  getExportFormats(): ExportFormat[] {
    return this.EXPORT_FORMATS;
  }

  // Export générique
  async exportTasks(format: 'json' | 'csv' | 'ical') {
    switch (format) {
      case 'json':
        this.downloadJSON();
        break;
      case 'csv':
        this.downloadCSV();
        break;
      case 'ical':
        this.downloadICalendar();
        break;
    }
  }

  // Synchronisation automatique (placeholder pour future implémentation)
  async syncWithGoogleCalendar(): Promise<boolean> {
    // TODO: Implémenter OAuth2 avec Google Calendar API
    console.log('Google Calendar sync - À implémenter avec OAuth2');
    return false;
  }

  async syncWithOutlook(): Promise<boolean> {
    // TODO: Implémenter OAuth2 avec Microsoft Graph API
    console.log('Outlook sync - À implémenter avec OAuth2');
    return false;
  }

  async syncWithNotion(): Promise<boolean> {
    // TODO: Implémenter avec Notion API
    console.log('Notion sync - À implémenter avec Notion API');
    return false;
  }
}
