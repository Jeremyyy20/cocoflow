export type Role = 'admin' | 'member' | 'guest';

export interface Permission {
  module: string;
  canRead: boolean;
  canWrite: boolean;
  canDelete: boolean;
}

export interface UserRole {
  userId: string;
  role: Role;
  permissions: Permission[];
}
