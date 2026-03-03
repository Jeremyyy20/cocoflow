import { Injectable, inject } from '@angular/core';
import { FileParserService, FileParseResult } from './file-parser.service';

export interface AIConversation {
  id: string;
  messages: AIMessage[];
  attachedFiles: FileParseResult[];
  createdAt: Date;
}

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  fileContext?: FileParseResult;
}

@Injectable({
  providedIn: 'root'
})
export class AIService {
  private fileParser = inject(FileParserService);
  private conversations: AIConversation[] = [];

  /**
   * Suggère une tâche basée sur l'input
   */
  suggestTask(input: string): string {
    // Intégration IA à compléter avec une vraie API
    const suggestions = [
      `📝 Créer une tâche: "${input}"`,
      `⏰ Planifier pour aujourd'hui: "${input}"`,
      `🎯 Haute priorité: "${input}"`,
      `📚 Cours à réviser: "${input}"`
    ];
    return suggestions[Math.floor(Math.random() * suggestions.length)];
  }

  /**
   * Résume un texte
   */
  summarize(text: string): string {
    // Dans une vraie app, ceci utiliserait une API IA
    const words = text.split(' ');
    const firstSentence = text.split('.')[0];
    return `📄 Résumé IA:\n\n${firstSentence}...\n\n` +
           `📊 Statistiques:\n` +
           `- ${words.length} mots\n` +
           `- ${text.split('.').length} phrases\n` +
           `- ${Math.ceil(words.length / 200)} minutes de lecture`;
  }

  /**
   * Analyse un fichier et génère des insights
   */
  async analyzeFile(file: File): Promise<{
    summary: string;
    keyPoints: string[];
    suggestions: string[];
    parseResult: FileParseResult;
  }> {
    const parseResult = await this.fileParser.parseFile(file);

    if (!parseResult.success) {
      return {
        summary: 'Impossible d\'analyser le fichier',
        keyPoints: [],
        suggestions: [],
        parseResult
      };
    }

    // Génère des insights basés sur le contenu
    const keyPoints = this.extractKeyPoints(parseResult.content);
    const suggestions = this.generateSuggestions(parseResult);

    return {
      summary: this.summarize(parseResult.content),
      keyPoints,
      suggestions,
      parseResult
    };
  }

  /**
   * Répond à une question basée sur le contexte des fichiers
   */
  async askQuestion(question: string, fileContext?: FileParseResult[]): Promise<string> {
    let context = '';
    
    if (fileContext && fileContext.length > 0) {
      context = '\n\n📎 Contexte des fichiers chargés:\n';
      context += fileContext.map(f => 
        `\n${f.metadata.fileName} (${f.metadata.fileType}):\n${f.content.substring(0, 500)}...`
      ).join('\n---\n');
    }

    // Dans une vraie app, ceci appellerait une API IA (OpenAI, Claude, etc.)
    return this.generateSmartResponse(question, context);
  }

  /**
   * Créer une nouvelle conversation
   */
  createConversation(): AIConversation {
    const conversation: AIConversation = {
      id: Date.now().toString(),
      messages: [],
      attachedFiles: [],
      createdAt: new Date()
    };
    this.conversations.push(conversation);
    return conversation;
  }

  /**
   * Ajoute un message à une conversation
   */
  addMessage(
    conversationId: string, 
    content: string, 
    role: 'user' | 'assistant',
    fileContext?: FileParseResult
  ): AIMessage {
    const conversation = this.conversations.find(c => c.id === conversationId);
    if (!conversation) throw new Error('Conversation non trouvée');

    const message: AIMessage = {
      id: Date.now().toString(),
      role,
      content,
      timestamp: new Date(),
      fileContext
    };

    conversation.messages.push(message);
    return message;
  }

  /**
   * Attache un fichier à une conversation
   */
  attachFileToConversation(conversationId: string, fileResult: FileParseResult): void {
    const conversation = this.conversations.find(c => c.id === conversationId);
    if (conversation) {
      conversation.attachedFiles.push(fileResult);
    }
  }

  private extractKeyPoints(content: string): string[] {
    // Extraction simple de points clés
    // Dans une vraie app, utilisez NLP ou une API IA
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 20);
    return sentences.slice(0, 5).map(s => '• ' + s.trim());
  }

  private generateSuggestions(parseResult: FileParseResult): string[] {
    const suggestions: string[] = [];

    if (parseResult.metadata.fileType === 'PDF') {
      suggestions.push('📝 Créer des notes de synthèse');
      suggestions.push('🎯 Extraire les tâches à faire');
      suggestions.push('📚 Ajouter aux ressources de cours');
    } else if (parseResult.metadata.fileType === 'Word') {
      suggestions.push('✏️ Continuer la rédaction');
      suggestions.push('📋 Créer un plan détaillé');
      suggestions.push('🔍 Vérifier l\'orthographe et la grammaire');
    } else if (parseResult.metadata.fileType === 'Excel') {
      suggestions.push('📊 Analyser les données');
      suggestions.push('📈 Créer des graphiques');
      suggestions.push('💰 Calculer le budget total');
    }

    suggestions.push('🤖 Poser des questions sur le contenu');
    return suggestions;
  }

  private generateSmartResponse(question: string, context: string): string {
    // Simulation d'IA - Dans une vraie app, utilisez OpenAI/Claude/etc.
    const lowerQuestion = question.toLowerCase();

    if (lowerQuestion.includes('résume') || lowerQuestion.includes('resume')) {
      return `🤖 Voici un résumé basé sur les documents:\n\n${context ? 
        'Les documents abordent plusieurs points importants...' : 
        'Aucun document n\'a été chargé pour générer un résumé.'}`;
    }

    if (lowerQuestion.includes('tâche') || lowerQuestion.includes('tache') || lowerQuestion.includes('todo')) {
      return `📋 J'ai identifié ces tâches potentielles:\n\n` +
             `1. Réviser le contenu principal\n` +
             `2. Compléter les sections manquantes\n` +
             `3. Préparer une présentation`;
    }

    if (lowerQuestion.includes('combien') || lowerQuestion.includes('nombre')) {
      return context ? 
        `📊 Selon les documents chargés, voici les statistiques...` :
        `Je n'ai pas assez d'informations pour répondre. Charge un document d'abord.`;
    }

    // Réponse générique
    return `🤖 Bonne question ! ${context ? 
      'Basé sur les documents chargés, je peux te dire que...' : 
      'Pour mieux t\'aider, tu peux charger des documents (PDF, Word, Excel) et je les analyserai pour toi.'}\n\n` +
      `💡 Astuce: Tu peux me demander de:\n` +
      `- Résumer un document\n` +
      `- Extraire les points clés\n` +
      `- Suggérer des tâches\n` +
      `- Analyser des données`;
  }

  /**
   * Génère des flashcards depuis un document
   */
  generateFlashcards(content: string): { question: string; answer: string }[] {
    // Simulation - Dans une vraie app, utilisez IA pour extraire Q&A pertinentes
    return [
      {
        question: 'Point clé 1 du document',
        answer: 'Réponse détaillée extraite du contenu'
      },
      {
        question: 'Point clé 2 du document',
        answer: 'Autre information importante'
      }
    ];
  }

  /**
   * Traduit du contenu
   */
  translate(text: string, targetLanguage: string): string {
    // Dans une vraie app, utilisez une API de traduction
    return `[Traduction en ${targetLanguage}]\n\n${text}`;
  }
}
