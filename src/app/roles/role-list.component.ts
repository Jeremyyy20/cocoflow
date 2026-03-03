import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RoleService } from './role.service';
import { UserRole } from './role.model';

@Component({
  selector: 'app-role-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './role-list.component.html',
  styleUrls: ['./role-list.component.css']
})
export class RoleListComponent {
  userRoles: UserRole[] = [];
  constructor(private roleService: RoleService) {
    this.userRoles = roleService['userRoles'];
  }
}
