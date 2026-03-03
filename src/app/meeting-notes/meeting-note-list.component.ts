import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MeetingNoteService } from './meeting-note.service';
import { MeetingNote } from './meeting-note.model';
import { AIService } from '../ai/ai.service';

@Component({
  selector: 'app-meeting-note-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './meeting-note-list.component.html',
  styleUrls: ['./meeting-note-list.component.css']
})
export class MeetingNoteListComponent {
  notes: MeetingNote[] = [];
  showAddForm = false;
  newNote: any = {
    title: '',
    content: '',
    participants: ''
  };

  constructor(
    private meetingNoteService: MeetingNoteService,
    private aiService: AIService
  ) {
    this.notes = meetingNoteService.getAll();
  }

  addNote() {
    if (this.newNote.title && this.newNote.content) {
      const participants = this.newNote.participants.split(',').map((p: string) => p.trim()).filter((p: string) => p);
      const summary = this.aiService.summarize(this.newNote.content);
      
      const note: MeetingNote = {
        id: Date.now().toString(),
        title: this.newNote.title,
        content: this.newNote.content,
        date: new Date(),
        participants: participants.length > 0 ? participants : ['user1'],
        summary: summary
      };
      
      this.meetingNoteService.create(note);
      this.notes = this.meetingNoteService.getAll();
      this.newNote = { title: '', content: '', participants: '' };
      this.showAddForm = false;
    }
  }

  deleteNote(id: string) {
    this.meetingNoteService.delete(id);
    this.notes = this.meetingNoteService.getAll();
  }
}
