import { Injectable } from '@angular/core';

export interface FileParseResult {
  success: boolean;
  content: string;
  metadata: {
    fileName: string;
    fileType: string;
    fileSize: number;
    pageCount?: number;
    wordCount?: number;
  };
  error?: string;
}

@Injectable({
  providedIn: 'root'
})
export class FileParserService {

  /**
   * Parse un fichier PDF
   * Note: Dans une vraie application, utilisez pdf.js ou une bibliothèque similaire
   */
  async parsePDF(file: File): Promise<FileParseResult> {
    try {
      // Simulation - Dans une vraie app, utilisez pdf.js
      const text = await this.readFileAsText(file);
      
      return {
        success: true,
        content: this.simulatePDFExtraction(text),
        metadata: {
          fileName: file.name,
          fileType: 'PDF',
          fileSize: file.size,
          pageCount: this.estimatePageCount(text),
          wordCount: this.countWords(text)
        }
      };
    } catch (error) {
      return {
        success: false,
        content: '',
        metadata: {
          fileName: file.name,
          fileType: 'PDF',
          fileSize: file.size
        },
        error: 'Erreur lors de la lecture du PDF: ' + error
      };
    }
  }

  /**
   * Parse un fichier Word (.docx)
   * Note: Dans une vraie application, utilisez mammoth.js
   */
  async parseWord(file: File): Promise<FileParseResult> {
    try {
      // Simulation - Dans une vraie app, utilisez mammoth.js
      const arrayBuffer = await file.arrayBuffer();
      const text = await this.extractWordText(arrayBuffer);
      
      return {
        success: true,
        content: text,
        metadata: {
          fileName: file.name,
          fileType: 'Word',
          fileSize: file.size,
          wordCount: this.countWords(text)
        }
      };
    } catch (error) {
      return {
        success: false,
        content: '',
        metadata: {
          fileName: file.name,
          fileType: 'Word',
          fileSize: file.size
        },
        error: 'Erreur lors de la lecture du document Word: ' + error
      };
    }
  }

  /**
   * Parse un fichier Excel (.xlsx)
   * Note: Dans une vraie application, utilisez SheetJS (xlsx)
   */
  async parseExcel(file: File): Promise<FileParseResult> {
    try {
      // Simulation - Dans une vraie app, utilisez SheetJS
      const arrayBuffer = await file.arrayBuffer();
      const data = await this.extractExcelData(arrayBuffer);
      
      return {
        success: true,
        content: data,
        metadata: {
          fileName: file.name,
          fileType: 'Excel',
          fileSize: file.size
        }
      };
    } catch (error) {
      return {
        success: false,
        content: '',
        metadata: {
          fileName: file.name,
          fileType: 'Excel',
          fileSize: file.size
        },
        error: 'Erreur lors de la lecture du fichier Excel: ' + error
      };
    }
  }

  /**
   * Parse automatiquement selon le type de fichier
   */
  async parseFile(file: File): Promise<FileParseResult> {
    const extension = file.name.split('.').pop()?.toLowerCase();

    switch (extension) {
      case 'pdf':
        return this.parsePDF(file);
      case 'docx':
      case 'doc':
        return this.parseWord(file);
      case 'xlsx':
      case 'xls':
        return this.parseExcel(file);
      case 'txt':
        return this.parseTextFile(file);
      default:
        return {
          success: false,
          content: '',
          metadata: {
            fileName: file.name,
            fileType: 'Inconnu',
            fileSize: file.size
          },
          error: 'Type de fichier non supporté. Formats acceptés: PDF, Word, Excel, TXT'
        };
    }
  }

  private async parseTextFile(file: File): Promise<FileParseResult> {
    try {
      const text = await this.readFileAsText(file);
      return {
        success: true,
        content: text,
        metadata: {
          fileName: file.name,
          fileType: 'Text',
          fileSize: file.size,
          wordCount: this.countWords(text)
        }
      };
    } catch (error) {
      return {
        success: false,
        content: '',
        metadata: {
          fileName: file.name,
          fileType: 'Text',
          fileSize: file.size
        },
        error: 'Erreur lors de la lecture du fichier texte'
      };
    }
  }

  private readFileAsText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = reject;
      reader.readAsText(file);
    });
  }

  private simulatePDFExtraction(rawText: string): string {
    // Dans une vraie app, ceci serait fait par pdf.js
    return `[Contenu extrait du PDF]\n\n${rawText}\n\n[Fin du contenu PDF]`;
  }

  private async extractWordText(arrayBuffer: ArrayBuffer): Promise<string> {
    // Dans une vraie app, utilisez mammoth.js
    // Pour l'instant, retourne un texte de démonstration
    return `[Document Word analysé]\n\nCeci est une simulation de l'extraction de texte depuis un document Word.\nDans une application réelle, mammoth.js serait utilisé pour extraire le contenu complet.\n\n[Fin du document]`;
  }

  private async extractExcelData(arrayBuffer: ArrayBuffer): Promise<string> {
    // Dans une vraie app, utilisez SheetJS
    // Pour l'instant, retourne un texte structuré de démonstration
    return `[Document Excel analysé]\n\n` +
           `Feuille 1: Données\n` +
           `| Colonne A | Colonne B | Colonne C |\n` +
           `|-----------|-----------|----------|\n` +
           `| Valeur 1  | Valeur 2  | Valeur 3 |\n` +
           `| Valeur 4  | Valeur 5  | Valeur 6 |\n\n` +
           `[Fin du document Excel]`;
  }

  private countWords(text: string): number {
    return text.trim().split(/\s+/).length;
  }

  private estimatePageCount(text: string): number {
    // Estimation simple: ~500 mots par page
    const words = this.countWords(text);
    return Math.ceil(words / 500);
  }

  /**
   * Vérifie si un type de fichier est supporté
   */
  isSupportedFileType(fileName: string): boolean {
    const extension = fileName.split('.').pop()?.toLowerCase();
    return ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'txt'].includes(extension || '');
  }

  /**
   * Obtient une description du type de fichier
   */
  getFileTypeDescription(fileName: string): string {
    const extension = fileName.split('.').pop()?.toLowerCase();
    const descriptions: Record<string, string> = {
      'pdf': 'Document PDF',
      'doc': 'Document Word (ancien format)',
      'docx': 'Document Word',
      'xls': 'Classeur Excel (ancien format)',
      'xlsx': 'Classeur Excel',
      'txt': 'Fichier texte'
    };
    return descriptions[extension || ''] || 'Type inconnu';
  }
}
