export interface MeetingNote {
  id: string;
  title: string;
  content: string;
  date: Date;
  participants: string[];
  summary?: string;
  folderId?: string; // Lier la note de réunion à un dossier
  location?: string;
  actionItems?: string[];
}
