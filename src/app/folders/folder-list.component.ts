import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FolderService } from './folder.service';
import { Folder } from './folder.model';

@Component({
  selector: 'app-folder-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './folder-list.component.html',
  styleUrls: ['./folder-list.component.css']
})
export class FolderListComponent {
  folders: Folder[] = [];
  showAddForm = false;
  newFolder: any = {
    name: '',
    description: '',
    budget: 0
  };

  constructor(private folderService: FolderService) {
    this.folders = folderService.getAll();
  }

  addFolder() {
    if (this.newFolder.name) {
      const folder: Folder = {
        id: Date.now().toString(),
        name: this.newFolder.name,
        description: this.newFolder.description || undefined,
        tasks: [],
        members: ['user1'],
        budget: this.newFolder.budget || undefined
      };
      this.folderService.create(folder);
      this.folders = this.folderService.getAll();
      this.newFolder = { name: '', description: '', budget: 0 };
      this.showAddForm = false;
    }
  }

  deleteFolder(id: string) {
    this.folderService.delete(id);
    this.folders = this.folderService.getAll();
  }
}
