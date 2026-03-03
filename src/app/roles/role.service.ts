import { Injectable } from '@angular/core';
import { UserRole, Role, Permission } from './role.model';

@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private userRoles: UserRole[] = [
    {
      userId: 'user1',
      role: 'admin',
      permissions: [
        { module: 'tasks', canRead: true, canWrite: true, canDelete: true },
        { module: 'projects', canRead: true, canWrite: true, canDelete: true }
      ]
    },
    {
      userId: 'user2',
      role: 'member',
      permissions: [
        { module: 'tasks', canRead: true, canWrite: true, canDelete: false },
        { module: 'projects', canRead: true, canWrite: false, canDelete: false }
      ]
    },
    {
      userId: 'user3',
      role: 'guest',
      permissions: [
        { module: 'tasks', canRead: true, canWrite: false, canDelete: false },
        { module: 'projects', canRead: true, canWrite: false, canDelete: false }
      ]
    }
  ];

  getRole(userId: string): Role | undefined {
    return this.userRoles.find(u => u.userId === userId)?.role;
  }

  setRole(userId: string, role: Role): void {
    const user = this.userRoles.find(u => u.userId === userId);
    if (user) user.role = role;
    else this.userRoles.push({ userId, role, permissions: [] });
  }

  setPermissions(userId: string, permissions: Permission[]): void {
    const user = this.userRoles.find(u => u.userId === userId);
    if (user) user.permissions = permissions;
  }
}
