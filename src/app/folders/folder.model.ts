export interface Folder {
  id: string;
  name: string;
  description?: string;
  tasks: string[]; // Deprecated - Utilisez folderId dans Task à la place
  members: string[];
  budget?: number;
  color?: string; // Couleur pour identifier visuellement le dossier
  icon?: string; // Icône emoji pour le dossier
  createdAt?: Date;
  updatedAt?: Date;
}

// Helper pour compter les éléments liés à un dossier
export interface FolderStats {
  taskCount: number;
  eventCount: number;
  noteCount: number;
  meetingNoteCount: number;
  completedTasks: number;
  upcomingEvents: number;
}
