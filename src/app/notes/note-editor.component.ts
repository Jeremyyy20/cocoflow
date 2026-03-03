import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NoteService } from './note.service';
import { Note } from './note.model';
import { RichTextEditorComponent } from './rich-text-editor.component';

@Component({
  selector: 'app-note-editor',
  standalone: true,
  imports: [CommonModule, FormsModule, RichTextEditorComponent],
  templateUrl: './note-editor.component.html',
  styleUrls: ['./note-editor.component.css']
})
export class NoteEditorComponent {
  @ViewChild(RichTextEditorComponent) editor!: RichTextEditorComponent;
  
  notes: Note[] = [];
  selectedNote: Note | null = null;
  isCreatingNew = false;
  newNoteTitle = '';
  editorContent = '';

  constructor(private noteService: NoteService) {
    this.notes = noteService.getAll();
  }

  selectNote(note: Note) {
    this.selectedNote = note;
    this.isCreatingNew = false;
    this.newNoteTitle = '';
    setTimeout(() => {
      if (this.editor) {
        this.editor.setContent(note.content);
      }
    }, 100);
  }

  startNewNote() {
    this.isCreatingNew = true;
    this.selectedNote = null;
    this.newNoteTitle = '';
    this.editorContent = '';
    setTimeout(() => {
      if (this.editor) {
        this.editor.setContent('');
      }
    }, 100);
  }

  saveNewNote() {
    if (!this.newNoteTitle.trim()) {
      alert('Veuillez donner un titre à votre note');
      return;
    }

    const content = this.editor ? this.editor.getContent() : this.editorContent;
    const note: Note = {
      id: Date.now().toString(),
      title: this.newNoteTitle,
      content: content,
      created: new Date(),
      author: 'user1'
    };
    
    this.noteService.create(note);
    this.notes = this.noteService.getAll();
    this.selectedNote = note;
    this.isCreatingNew = false;
    this.newNoteTitle = '';
  }

  updateNote() {
    if (!this.selectedNote) return;

    const content = this.editor ? this.editor.getContent() : '';
    this.selectedNote.content = content;
    this.noteService.update(this.selectedNote.id, this.selectedNote);
  }

  deleteNote(id: string) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette note ?')) {
      this.noteService.delete(id);
      this.notes = this.noteService.getAll();
      if (this.selectedNote?.id === id) {
        this.selectedNote = null;
        this.isCreatingNew = false;
      }
    }
  }

  onContentChange(html: string) {
    this.editorContent = html;
    if (this.selectedNote) {
      this.updateNote();
    }
  }

  // Export methods
  exportToPDF() {
    if (!this.selectedNote) {
      alert('Veuillez sélectionner une note à exporter');
      return;
    }

    import('jspdf').then(({ jsPDF }) => {
      const doc = new jsPDF();
      
      // Add title
      doc.setFontSize(18);
      doc.text(this.selectedNote!.title, 20, 20);
      
      // Add content (strip HTML)
      doc.setFontSize(12);
      const content = this.stripHTML(this.selectedNote!.content);
      const lines = doc.splitTextToSize(content, 170);
      doc.text(lines, 20, 35);
      
      // Save
      doc.save(`${this.selectedNote!.title}.pdf`);
    }).catch(err => {
      console.error('Erreur lors de l\'export PDF:', err);
      alert('Impossible d\'exporter en PDF. Veuillez installer jspdf.');
    });
  }

  exportToWord() {
    if (!this.selectedNote) {
      alert('Veuillez sélectionner une note à exporter');
      return;
    }

    import('docx').then(({ Document, Packer, Paragraph, TextRun, AlignmentType }) => {
      const doc = new Document({
        sections: [{
          properties: {},
          children: [
            new Paragraph({
              text: this.selectedNote!.title,
              heading: 'Heading1',
              alignment: AlignmentType.CENTER,
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: this.stripHTML(this.selectedNote!.content),
                }),
              ],
            }),
          ],
        }],
      });

      Packer.toBlob(doc).then(blob => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${this.selectedNote!.title}.docx`;
        link.click();
        window.URL.revokeObjectURL(url);
      });
    }).catch(err => {
      console.error('Erreur lors de l\'export Word:', err);
      alert('Impossible d\'exporter en Word. Veuillez installer docx.');
    });
  }

  private stripHTML(html: string): string {
    const temp = document.createElement('div');
    temp.innerHTML = html;
    return temp.textContent || temp.innerText || '';
  }
}
