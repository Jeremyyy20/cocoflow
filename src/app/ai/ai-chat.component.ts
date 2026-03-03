import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AIService, AIMessage } from './ai.service';
import { FileParserService, FileParseResult } from './file-parser.service';

@Component({
  selector: 'app-ai-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ai-chat.component.html',
  styleUrls: ['./ai-chat.component.css']
})
export class AIChatComponent {
  messages = signal<AIMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: '👋 Bonjour ! Je suis ton assistant IA avancé.\n\n' +
               '📎 **Nouvelle fonctionnalité** : Tu peux maintenant glisser-déposer des fichiers ici !\n\n' +
               '📄 **Je peux lire** :\n' +
               '• PDF - Documents de cours, articles\n' +
               '• Word (.docx) - Tes notes, dissertations\n' +
               '• Excel (.xlsx) - Tableaux de données, budgets\n\n' +
               '💡 Essaie de me demander :\n' +
               '• "Résume ce document"\n' +
               '• "Quels sont les points clés ?"\n' +
               '• "Aide-moi à organiser mes tâches"',
      timestamp: new Date()
    }
  ]);
  
  userInput = '';
  isTyping = signal(false);
  attachedFiles = signal<FileParseResult[]>([]);
  isDragging = signal(false);
  uploadProgress = signal(0);

  constructor(
    private aiService: AIService,
    private fileParser: FileParserService
  ) {}

  async sendMessage() {
    if (!this.userInput.trim() && this.attachedFiles().length === 0) return;

    // Add user message
    const userMessage: AIMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: this.userInput || '📎 Fichier(s) chargé(s)',
      timestamp: new Date()
    };
    this.messages.update(msgs => [...msgs, userMessage]);

    const question = this.userInput;
    const filesContext = this.attachedFiles();
    this.userInput = '';
    this.isTyping.set(true);

    // Simulate AI response
    setTimeout(async () => {
      let response: string;
      
      if (filesContext.length > 0 && !question.trim()) {
        // Analyse automatique des fichiers
        response = await this.analyzeAttachedFiles(filesContext);
      } else {
        // Réponse avec contexte de fichiers
        response = await this.aiService.askQuestion(question, filesContext);
      }

      const aiMessage: AIMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date()
      };
      this.messages.update(msgs => [...msgs, aiMessage]);
      this.isTyping.set(false);
      
      // Auto scroll to bottom
      setTimeout(() => this.scrollToBottom(), 100);
    }, 1500);
  }

  async onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      await this.processFiles(Array.from(input.files));
    }
  }

  async onFileDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragging.set(false);

    if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
      await this.processFiles(Array.from(event.dataTransfer.files));
    }
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragging.set(true);
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDragging.set(false);
  }

  private async processFiles(files: File[]) {
    this.uploadProgress.set(0);
    const validFiles = files.filter(f => this.fileParser.isSupportedFileType(f.name));

    if (validFiles.length === 0) {
      alert('⚠️ Type de fichier non supporté. Utilisez PDF, Word ou Excel.');
      return;
    }

    for (let i = 0; i < validFiles.length; i++) {
      const file = validFiles[i];
      this.uploadProgress.set(((i + 1) / validFiles.length) * 100);
      
      const result = await this.fileParser.parseFile(file);
      
      if (result.success) {
        this.attachedFiles.update(files => [...files, result]);
        
        // Message de confirmation
        const confirmMessage: AIMessage = {
          id: Date.now().toString() + '_confirm',
          role: 'assistant',
          content: `✅ **${result.metadata.fileName}** chargé avec succès !\n\n` +
                   `📊 Informations :\n` +
                   `• Type : ${result.metadata.fileType}\n` +
                   `• Taille : ${this.formatFileSize(result.metadata.fileSize)}\n` +
                   (result.metadata.wordCount ? `• Mots : ${result.metadata.wordCount}\n` : '') +
                   (result.metadata.pageCount ? `• Pages : ${result.metadata.pageCount}\n` : '') +
                   `\n💡 Tu peux maintenant me poser des questions sur ce document !`,
          timestamp: new Date(),
          fileContext: result
        };
        this.messages.update(msgs => [...msgs, confirmMessage]);
      } else {
        alert(`❌ Erreur lors du chargement de ${file.name}: ${result.error}`);
      }
    }

    this.uploadProgress.set(0);
    setTimeout(() => this.scrollToBottom(), 100);
  }

  private async analyzeAttachedFiles(files: FileParseResult[]): Promise<string> {
    let analysis = '📊 **Analyse des fichiers chargés :**\n\n';

    for (const file of files) {
      const insights = await this.aiService.analyzeFile(
        new File([file.content], file.metadata.fileName)
      );

      analysis += `📄 **${file.metadata.fileName}**\n`;
      analysis += `${insights.summary}\n\n`;
      
      if (insights.keyPoints.length > 0) {
        analysis += '🔑 **Points clés** :\n';
        insights.keyPoints.forEach(point => analysis += `${point}\n`);
        analysis += '\n';
      }

      if (insights.suggestions.length > 0) {
        analysis += '💡 **Suggestions** :\n';
        insights.suggestions.forEach(sug => analysis += `${sug}\n`);
        analysis += '\n';
      }

      analysis += '---\n\n';
    }

    return analysis;
  }

  removeFile(index: number) {
    this.attachedFiles.update(files => files.filter((_, i) => i !== index));
  }

  clearAllFiles() {
    this.attachedFiles.set([]);
  }

  private formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  private scrollToBottom() {
    const chatContainer = document.querySelector('.messages-container');
    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  }
}
