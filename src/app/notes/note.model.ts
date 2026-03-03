export interface Note {
  id: string;
  title: string;
  content: string;
  created: Date;
  updated?: Date;
  author: string;
  folderId?: string;
}
