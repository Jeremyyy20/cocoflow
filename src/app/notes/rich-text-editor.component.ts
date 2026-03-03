import { Component, ElementRef, ViewChild, AfterViewInit, Output, EventEmitter, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

declare var Quill: any;

@Component({
  selector: 'app-rich-text-editor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modern-editor-container">
      <!-- Barre de personnalisation moderne -->
      <div class="customization-bar">
        <div class="flex items-center gap-4 flex-wrap">
          <div class="flex items-center gap-2">
            <label class="text-xs text-gray-400 font-medium">🎨 Police</label>
            <select [(ngModel)]="selectedFont" (change)="changeFont()" class="modern-select">
              <option value="Arial">Arial</option>
              <option value="Georgia">Georgia</option>
              <option value="Times New Roman">Times New Roman</option>
              <option value="Courier New">Courier New</option>
              <option value="Verdana">Verdana</option>
              <option value="Roboto">Roboto</option>
              <option value="Open Sans">Open Sans</option>
              <option value="Lato">Lato</option>
              <option value="Montserrat">Montserrat</option>
              <option value="Poppins">Poppins</option>
              <option value="Inter">Inter</option>
              <option value="Playfair Display">Playfair Display</option>
            </select>
          </div>
          
          <div class="flex items-center gap-2">
            <label class="text-xs text-gray-400 font-medium">📏 Taille</label>
            <select [(ngModel)]="fontSize" (change)="changeFontSize()" class="modern-select">
              <option value="12px">Petit</option>
              <option value="14px">Normal</option>
              <option value="16px">Moyen</option>
              <option value="18px">Grand</option>
              <option value="24px">Très Grand</option>
            </select>
          </div>

          <div class="flex items-center gap-2">
            <label class="text-xs text-gray-400 font-medium">🎯 Espacement</label>
            <select [(ngModel)]="lineHeight" (change)="changeLineHeight()" class="modern-select">
              <option value="1.3">Compact</option>
              <option value="1.5">Normal</option>
              <option value="1.8">Aéré</option>
              <option value="2.0">Large</option>
            </select>
          </div>

          <div class="flex items-center gap-2">
            <label class="text-xs text-gray-400 font-medium">🌙 Thème</label>
            <button (click)="toggleTheme()" class="theme-toggle">
              {{ isDarkTheme ? '☀️ Clair' : '🌙 Sombre' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Éditeur Quill -->
      <div #editor [class]="isDarkTheme ? 'editor-dark' : 'editor-light'" style="min-height: 400px;"></div>
    </div>
  `,
  styles: [`
    .modern-editor-container {
      background: linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(236, 72, 153, 0.1) 100%);
      border-radius: 12px;
      padding: 16px;
      border: 1px solid rgba(139, 92, 246, 0.3);
    }

    .customization-bar {
      background: rgba(17, 24, 39, 0.6);
      backdrop-filter: blur(10px);
      border-radius: 10px;
      padding: 16px;
      margin-bottom: 16px;
      border: 1px solid rgba(139, 92, 246, 0.2);
    }

    .modern-select {
      background: rgba(31, 41, 55, 0.8);
      color: white;
      border: 1px solid rgba(139, 92, 246, 0.4);
      border-radius: 8px;
      padding: 6px 12px;
      font-size: 0.875rem;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .modern-select:hover {
      border-color: rgba(139, 92, 246, 0.6);
      background: rgba(31, 41, 55, 1);
    }

    .modern-select:focus {
      outline: none;
      border-color: #8b5cf6;
      box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.2);
    }

    .theme-toggle {
      background: linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%);
      color: white;
      border: none;
      border-radius: 8px;
      padding: 6px 14px;
      font-size: 0.875rem;
      cursor: pointer;
      transition: all 0.3s ease;
      font-weight: 500;
    }

    .theme-toggle:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(139, 92, 246, 0.4);
    }

    .editor-light :host ::ng-deep .ql-toolbar {
      background: linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%);
      border: 1px solid #e5e7eb;
      border-top-left-radius: 10px;
      border-top-right-radius: 10px;
      border-bottom: none;
    }

    .editor-light :host ::ng-deep .ql-container {
      background: white;
      color: #1f2937;
      border: 1px solid #e5e7eb;
      border-bottom-left-radius: 10px;
      border-bottom-right-radius: 10px;
      min-height: 400px;
      font-size: 14px;
    }

    .editor-dark :host ::ng-deep .ql-toolbar {
      background: rgba(31, 41, 55, 0.95);
      border: 1px solid rgba(139, 92, 246, 0.3);
      border-top-left-radius: 10px;
      border-top-right-radius: 10px;
      border-bottom: none;
    }

    .editor-dark :host ::ng-deep .ql-toolbar .ql-stroke {
      stroke: #9ca3af !important;
    }

    .editor-dark :host ::ng-deep .ql-toolbar .ql-fill {
      fill: #9ca3af !important;
    }

    .editor-dark :host ::ng-deep .ql-toolbar .ql-picker-label {
      color: #9ca3af !important;
    }

    .editor-dark :host ::ng-deep .ql-toolbar button:hover,
    .editor-dark :host ::ng-deep .ql-toolbar button.ql-active {
      background: rgba(139, 92, 246, 0.2);
      border-radius: 4px;
    }

    .editor-dark :host ::ng-deep .ql-container {
      background: rgba(17, 24, 39, 0.95);
      color: #e5e7eb;
      border: 1px solid rgba(139, 92, 246, 0.3);
      border-bottom-left-radius: 10px;
      border-bottom-right-radius: 10px;
      min-height: 400px;
      font-size: 14px;
    }

    :host ::ng-deep .ql-editor {
      padding: 24px;
      line-height: 1.8;
    }

    :host ::ng-deep .ql-editor.ql-blank::before {
      color: #6b7280;
      font-style: italic;
    }

    :host ::ng-deep .ql-snow .ql-picker {
      color: inherit;
    }

    :host ::ng-deep .ql-toolbar button {
      transition: all 0.2s ease;
    }
  `]
})
export class RichTextEditorComponent implements AfterViewInit {
  @ViewChild('editor') editorElement!: ElementRef;
  @Output() contentChange = new EventEmitter<string>();
  @Input() initialContent: string = '';
  
  private quillInstance: any;
  selectedFont = 'Open Sans';
  fontSize = '14px';
  lineHeight = '1.8';
  isDarkTheme = true;

  ngAfterViewInit() {
    this.initQuill();
    this.applyCustomStyles();
  }

  private initQuill() {
    if (typeof Quill !== 'undefined') {
      this.quillInstance = new Quill(this.editorElement.nativeElement, {
        theme: 'snow',
        modules: {
          toolbar: [
            [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ 'color': [] }, { 'background': [] }],
            [{ 'script': 'sub' }, { 'script': 'super' }],
            [{ 'list': 'ordered' }, { 'list': 'bullet' }],
            [{ 'indent': '-1' }, { 'indent': '+1' }],
            [{ 'align': [] }],
            ['blockquote', 'code-block'],
            ['link', 'image', 'video'],
            ['clean']
          ]
        },
        placeholder: '✨ Écris tes notes, idées, cours... Laisse libre cours à ta créativité !'
      });

      if (this.initialContent) {
        this.quillInstance.root.innerHTML = this.initialContent;
      }

      this.quillInstance.on('text-change', () => {
        const html = this.quillInstance.root.innerHTML;
        this.contentChange.emit(html);
      });
    } else {
      console.warn('Quill not loaded. Please add Quill CDN to index.html');
    }
  }

  getContent(): string {
    return this.quillInstance ? this.quillInstance.root.innerHTML : '';
  }

  setContent(html: string) {
    if (this.quillInstance) {
      this.quillInstance.root.innerHTML = html;
    }
  }

  changeFont() {
    this.applyCustomStyles();
  }

  changeFontSize() {
    this.applyCustomStyles();
  }

  changeLineHeight() {
    this.applyCustomStyles();
  }

  toggleTheme() {
    this.isDarkTheme = !this.isDarkTheme;
  }

  private applyCustomStyles() {
    if (this.quillInstance) {
      const editor = this.quillInstance.root;
      editor.style.fontFamily = this.selectedFont;
      editor.style.fontSize = this.fontSize;
      editor.style.lineHeight = this.lineHeight;
    }
  }
}
