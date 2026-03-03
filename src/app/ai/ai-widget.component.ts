import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AIService } from './ai.service';

@Component({
  selector: 'app-ai-widget',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ai-widget.component.html',
  styleUrls: ['./ai-widget.component.css']
})
export class AIWidgetComponent {
  suggestion: string = '';
  summary: string = '';
  constructor(private aiService: AIService) {}

  getSuggestion(input: string) {
    this.suggestion = this.aiService.suggestTask(input);
  }

  getSummary(text: string) {
    this.summary = this.aiService.summarize(text);
  }
}
