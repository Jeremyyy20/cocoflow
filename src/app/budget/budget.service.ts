import { Injectable } from '@angular/core';
import { Budget } from './budget.model';

@Injectable({
  providedIn: 'root'
})
export class BudgetService {
  private budgets: Budget[] = [];

  getByProject(projectId: string): Budget | undefined {
    return this.budgets.find(b => b.projectId === projectId);
  }

  addExpense(projectId: string, amount: number): void {
    const budget = this.budgets.find(b => b.projectId === projectId);
    if (budget) {
      budget.spent += amount;
      budget.remaining = budget.total - budget.spent;
    }
  }

  setBudget(projectId: string, total: number): void {
    let budget = this.budgets.find(b => b.projectId === projectId);
    if (!budget) {
      budget = { id: projectId, projectId, total, spent: 0, remaining: total };
      this.budgets.push(budget);
    } else {
      budget.total = total;
      budget.remaining = total - budget.spent;
    }
  }
}
