import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NoteService } from './note.service';
import { Note } from './note.model';

@Component({
  selector: 'app-note-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './note-list.component.html',
  styleUrls: ['./note-list.component.css']
})
export class NoteListComponent {
  notes: Note[] = [];
  showAddForm = false;
  newNote: any = {
    title: '',
    content: ''
  };

  constructor(private noteService: NoteService) {
    this.notes = noteService.getAll();
  }

  addNote() {
    if (this.newNote.title && this.newNote.content) {
      const note: Note = {
        id: Date.now().toString(),
        title: this.newNote.title,
        content: this.newNote.content,
        created: new Date(),
        author: 'user1'
      };
      this.noteService.create(note);
      this.notes = this.noteService.getAll();
      this.newNote = { title: '', content: '' };
      this.showAddForm = false;
    }
  }

  deleteNote(id: string) {
    this.noteService.delete(id);
    this.notes = this.noteService.getAll();
  }
}
