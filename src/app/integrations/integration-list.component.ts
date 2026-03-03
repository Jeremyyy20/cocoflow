import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IntegrationService } from './integration.service';
import { Integration } from './integration.model';
import { MusicIntegrationComponent } from './music-integration.component';

@Component({
  selector: 'app-integration-list',
  standalone: true,
  imports: [CommonModule, MusicIntegrationComponent],
  templateUrl: './integration-list.component.html',
  styleUrls: ['./integration-list.component.css']
})
export class IntegrationListComponent {
  integrations: Integration[] = [];
  constructor(private integrationService: IntegrationService) {
    this.integrations = integrationService.getAll();
  }
}
