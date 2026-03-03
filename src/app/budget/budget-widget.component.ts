import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BudgetService } from './budget.service';
import { Budget } from './budget.model';

@Component({
  selector: 'app-budget-widget',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './budget-widget.component.html',
  styleUrls: ['./budget-widget.component.css']
})
export class BudgetWidgetComponent {
  budgets: Budget[] = [];
  constructor(private budgetService: BudgetService) {
    // Exemple : afficher tous les budgets
    this.budgets = [
      { id: '1', projectId: 'A', total: 1000, spent: 200, remaining: 800 },
      { id: '2', projectId: 'B', total: 500, spent: 100, remaining: 400 }
    ];
  }
}
