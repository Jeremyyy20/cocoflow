import { Injectable } from '@angular/core';
import { Integration } from './integration.model';

@Injectable({
  providedIn: 'root'
})
export class IntegrationService {
  private integrations: Integration[] = [
    {
      id: '1',
      type: 'google-sheet',
      config: {},
      enabled: true
    },
    {
      id: '2',
      type: 'slack',
      config: {},
      enabled: false
    },
    {
      id: '3',
      type: 'excel',
      config: {},
      enabled: true
    }
  ];

  getAll(): Integration[] {
    return this.integrations;
  }

  enable(id: string): void {
    const integ = this.integrations.find(i => i.id === id);
    if (integ) integ.enabled = true;
  }

  disable(id: string): void {
    const integ = this.integrations.find(i => i.id === id);
    if (integ) integ.enabled = false;
  }
}
