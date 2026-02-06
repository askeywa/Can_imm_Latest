/**
 * Frontend Role-Based Access Control (RBAC) Configuration
 * Mirrors backend RBAC system for frontend permission checks
 */

export interface Permission {
  id: string;
  name: string;
  description: string;
  category: 'client' | 'team' | 'system' | 'reports' | 'documents' | 'settings';
  level: 'read' | 'write' | 'delete' | 'admin';
}

export interface RolePermissions {
  role: string;
  permissions: string[];
  restrictions: string[];
  description: string;
}

/**
 * Available Permissions (matches backend)
 */
export const PERMISSIONS: Record<string, Permission> = {
  // Client Management
  'clients.view': {
    id: 'clients.view',
    name: 'View Clients',
    description: 'View client information and profiles',
    category: 'client',
    level: 'read'
  },
  'clients.create': {
    id: 'clients.create',
    name: 'Create Clients',
    description: 'Add new clients to the system',
    category: 'client',
    level: 'write'
  },
  'clients.edit': {
    id: 'clients.edit',
    name: 'Edit Clients',
    description: 'Modify client information and profiles',
    category: 'client',
    level: 'write'
  },
  'clients.delete': {
    id: 'clients.delete',
    name: 'Delete Clients',
    description: 'Remove clients from the system',
    category: 'client',
    level: 'delete'
  },
  'clients.assign': {
    id: 'clients.assign',
    name: 'Assign Clients',
    description: 'Assign clients to team members',
    category: 'client',
    level: 'write'
  },
  'clients.view_all': {
    id: 'clients.view_all',
    name: 'View All Clients',
    description: 'View all clients in the tenant (not just assigned ones)',
    category: 'client',
    level: 'read'
  },

  // Application Management
  'applications.view': {
    id: 'applications.view',
    name: 'View Applications',
    description: 'View client applications and status',
    category: 'client',
    level: 'read'
  },
  'applications.create': {
    id: 'applications.create',
    name: 'Create Applications',
    description: 'Create new applications for clients',
    category: 'client',
    level: 'write'
  },
  'applications.edit': {
    id: 'applications.edit',
    name: 'Edit Applications',
    description: 'Modify application details and status',
    category: 'client',
    level: 'write'
  },
  'applications.delete': {
    id: 'applications.delete',
    name: 'Delete Applications',
    description: 'Remove applications from the system',
    category: 'client',
    level: 'delete'
  },
  'applications.submit': {
    id: 'applications.submit',
    name: 'Submit Applications',
    description: 'Submit applications to government agencies',
    category: 'client',
    level: 'write'
  },

  // Document Management
  'documents.view': {
    id: 'documents.view',
    name: 'View Documents',
    description: 'View client documents and files',
    category: 'documents',
    level: 'read'
  },
  'documents.upload': {
    id: 'documents.upload',
    name: 'Upload Documents',
    description: 'Upload documents for clients',
    category: 'documents',
    level: 'write'
  },
  'documents.download': {
    id: 'documents.download',
    name: 'Download Documents',
    description: 'Download client documents',
    category: 'documents',
    level: 'read'
  },
  'documents.delete': {
    id: 'documents.delete',
    name: 'Delete Documents',
    description: 'Remove documents from the system',
    category: 'documents',
    level: 'delete'
  },

  // Team Management
  'team.view': {
    id: 'team.view',
    name: 'View Team Members',
    description: 'View team member information',
    category: 'team',
    level: 'read'
  },
  'team.create': {
    id: 'team.create',
    name: 'Create Team Members',
    description: 'Add new team members',
    category: 'team',
    level: 'write'
  },
  'team.edit': {
    id: 'team.edit',
    name: 'Edit Team Members',
    description: 'Modify team member information and roles',
    category: 'team',
    level: 'write'
  },
  'team.delete': {
    id: 'team.delete',
    name: 'Delete Team Members',
    description: 'Remove team members from the system',
    category: 'team',
    level: 'delete'
  },
  'team.manage_roles': {
    id: 'team.manage_roles',
    name: 'Manage Roles',
    description: 'Assign and modify team member roles',
    category: 'team',
    level: 'admin'
  },

  // Reports and Analytics
  'reports.view': {
    id: 'reports.view',
    name: 'View Reports',
    description: 'View system reports and analytics',
    category: 'reports',
    level: 'read'
  },
  'reports.export': {
    id: 'reports.export',
    name: 'Export Reports',
    description: 'Export reports to various formats',
    category: 'reports',
    level: 'read'
  },
  'reports.create': {
    id: 'reports.create',
    name: 'Create Reports',
    description: 'Create custom reports',
    category: 'reports',
    level: 'write'
  },

  // System Settings
  'settings.view': {
    id: 'settings.view',
    name: 'View Settings',
    description: 'View system and tenant settings',
    category: 'settings',
    level: 'read'
  },
  'settings.edit': {
    id: 'settings.edit',
    name: 'Edit Settings',
    description: 'Modify system and tenant settings',
    category: 'settings',
    level: 'write'
  },
  'settings.branding': {
    id: 'settings.branding',
    name: 'Manage Branding',
    description: 'Modify tenant branding and appearance',
    category: 'settings',
    level: 'write'
  },

  // Communication
  'messages.view': {
    id: 'messages.view',
    name: 'View Messages',
    description: 'View client messages and communications',
    category: 'client',
    level: 'read'
  },
  'messages.send': {
    id: 'messages.send',
    name: 'Send Messages',
    description: 'Send messages to clients',
    category: 'client',
    level: 'write'
  },

  // Tasks and Workflow
  'tasks.view': {
    id: 'tasks.view',
    name: 'View Tasks',
    description: 'View assigned tasks and workflow',
    category: 'client',
    level: 'read'
  },
  'tasks.create': {
    id: 'tasks.create',
    name: 'Create Tasks',
    description: 'Create tasks for team members',
    category: 'client',
    level: 'write'
  },
  'tasks.edit': {
    id: 'tasks.edit',
    name: 'Edit Tasks',
    description: 'Modify task details and status',
    category: 'client',
    level: 'write'
  },
  'tasks.assign': {
    id: 'tasks.assign',
    name: 'Assign Tasks',
    description: 'Assign tasks to team members',
    category: 'client',
    level: 'write'
  },

  // Finance and Revenue - Restricted to Tenant Admin Only
  'finance.view': {
    id: 'finance.view',
    name: 'View Finance',
    description: 'View financial data, revenue, and billing information',
    category: 'system',
    level: 'read'
  },
  'finance.manage': {
    id: 'finance.manage',
    name: 'Manage Finance',
    description: 'Manage financial data, revenue, and billing',
    category: 'system',
    level: 'admin'
  },
  'finance.export': {
    id: 'finance.export',
    name: 'Export Finance',
    description: 'Export financial reports and data',
    category: 'system',
    level: 'read'
  }
};

/**
 * Role-Based Permission Configuration (matches backend)
 */
export const ROLE_PERMISSIONS: Record<string, RolePermissions> = {
  // Tenant Admin Role - Full access including finance (only actual tenant admin)
  tenant_admin: {
    role: 'tenant_admin',
    description: 'Full administrative access to the tenant account including finance',
    permissions: [
      // Client Management - Full Access
      'clients.view', 'clients.create', 'clients.edit', 'clients.delete', 'clients.assign', 'clients.view_all',
      // Application Management - Full Access
      'applications.view', 'applications.create', 'applications.edit', 'applications.delete', 'applications.submit',
      // Document Management - Full Access
      'documents.view', 'documents.upload', 'documents.download', 'documents.delete',
      // Team Management - Full Access
      'team.view', 'team.create', 'team.edit', 'team.delete', 'team.manage_roles',
      // Reports - Full Access
      'reports.view', 'reports.export', 'reports.create',
      // Settings - Full Access
      'settings.view', 'settings.edit', 'settings.branding',
      // Communication - Full Access
      'messages.view', 'messages.send',
      // Tasks - Full Access
      'tasks.view', 'tasks.create', 'tasks.edit', 'tasks.assign',
      // Finance - Full Access (only for actual tenant admin)
      'finance.view', 'finance.manage', 'finance.export'
    ],
    restrictions: []
  },

  // Admin Team Member Role - Full access but NO finance (redirects to tenant admin dashboard)
  admin: {
    role: 'admin',
    description: 'Full access to tenant administration within team members. Redirects to tenant admin dashboard.',
    permissions: [
      // Client Management - Full Access
      'clients.view', 'clients.create', 'clients.edit', 'clients.delete', 'clients.assign', 'clients.view_all',
      // Application Management - Full Access
      'applications.view', 'applications.create', 'applications.edit', 'applications.delete', 'applications.submit',
      // Document Management - Full Access
      'documents.view', 'documents.upload', 'documents.download', 'documents.delete',
      // Team Management - Full Access
      'team.view', 'team.create', 'team.edit', 'team.delete', 'team.manage_roles',
      // Reports - Full Access
      'reports.view', 'reports.export', 'reports.create',
      // Settings - Full Access
      'settings.view', 'settings.edit', 'settings.branding',
      // Communication - Full Access
      'messages.view', 'messages.send',
      // Tasks - Full Access
      'tasks.view', 'tasks.create', 'tasks.edit', 'tasks.assign'
    ],
    restrictions: [
      // NO FINANCE ACCESS - restricted to actual tenant admin only
      'finance.view', 'finance.manage', 'finance.export'
    ]
  },

  // Visa Specialist - Team member admin for visa applications
  visa_specialist: {
    role: 'visa_specialist',
    description: 'Team member admin for visa-related applications. Can see all clients and manage team member dashboard.',
    permissions: [
      // Client Management - Full Access (can create, edit, delete, assign clients)
      'clients.view', 'clients.create', 'clients.edit', 'clients.delete', 'clients.assign', 'clients.view_all',
      // Application Management - Full Access
      'applications.view', 'applications.create', 'applications.edit', 'applications.delete', 'applications.submit',
      // Document Management - Full Access
      'documents.view', 'documents.upload', 'documents.download', 'documents.delete',
      // Team Management - View Only (can view other team members' dashboards)
      'team.view',
      // Reports - Full Access
      'reports.view', 'reports.export', 'reports.create',
      // Communication - Full Access
      'messages.view', 'messages.send',
      // Tasks - Full Access
      'tasks.view', 'tasks.create', 'tasks.edit', 'tasks.assign'
    ],
    restrictions: [
      'team.create', 'team.edit', 'team.delete', 'team.manage_roles', // Cannot manage team
      'settings.view', 'settings.edit', 'settings.branding', // Cannot access settings
      // NO FINANCE ACCESS - restricted to actual tenant admin only
      'finance.view', 'finance.manage', 'finance.export'
    ]
  },

  // Visa Filing - Form filling specialist
  visa_filing: {
    role: 'visa_filing',
    description: 'Form filling specialist. Can only view assigned clients and fill forms.',
    permissions: [
      // Client Management - Assigned Clients Only (read-only)
      'clients.view',
      // Application Management - Full Access (can fill forms)
      'applications.view', 'applications.create', 'applications.edit', 'applications.submit',
      // Document Management - Full Access (can upload/download documents)
      'documents.view', 'documents.upload', 'documents.download',
      // Communication - Full Access
      'messages.view', 'messages.send',
      // Tasks - View and Edit Assigned Tasks Only
      'tasks.view', 'tasks.edit'
    ],
    restrictions: [
      'clients.create', 'clients.edit', 'clients.delete', 'clients.assign', 'clients.view_all', // Cannot manage clients
      'applications.delete', // Cannot delete applications
      'documents.delete', // Cannot delete documents
      'team.view', 'team.create', 'team.edit', 'team.delete', 'team.manage_roles', // Cannot manage team
      'reports.view', 'reports.export', 'reports.create', // Cannot access reports
      'settings.view', 'settings.edit', 'settings.branding', // Cannot access settings
      'tasks.create', 'tasks.assign', // Cannot create or assign tasks
      // NO FINANCE ACCESS - restricted to actual tenant admin only
      'finance.view', 'finance.manage', 'finance.export'
    ]
  }
};

/**
 * Get permissions for a specific role
 */
export const getRolePermissions = (role: string): string[] => {
  return ROLE_PERMISSIONS[role]?.permissions || [];
};

/**
 * Get restrictions for a specific role
 */
export const getRoleRestrictions = (role: string): string[] => {
  return ROLE_PERMISSIONS[role]?.restrictions || [];
};

/**
 * Check if a role has a specific permission
 */
export const hasPermission = (role: string, permission: string): boolean => {
  const rolePermissions = getRolePermissions(role);
  return rolePermissions.includes(permission);
};

/**
 * Check if a role is restricted from a specific permission
 */
export const isRestricted = (role: string, permission: string): boolean => {
  const restrictions = getRoleRestrictions(role);
  return restrictions.includes(permission);
};

/**
 * Get all available roles
 */
export const getAvailableRoles = (): string[] => {
  return Object.keys(ROLE_PERMISSIONS);
};

/**
 * Get role information
 */
export const getRoleInfo = (role: string): RolePermissions | null => {
  return ROLE_PERMISSIONS[role] || null;
};

/**
 * Validate if a permission exists
 */
export const isValidPermission = (permission: string): boolean => {
  return permission in PERMISSIONS;
};

/**
 * Get permission information
 */
export const getPermissionInfo = (permission: string): Permission | null => {
  return PERMISSIONS[permission] || null;
};

/**
 * Check if user can access a specific feature
 * Takes into account user type and role
 */
export const canAccess = (userType: string, userRole: string, permission: string): boolean => {
  // Super admin has full access
  if (userType === 'super_admin') {
    return true;
  }

  // Tenant admin has full access (including finance)
  if (userType === 'tenant_admin') {
    return true;
  }

  // For team members, check role-based permissions
  if (userType === 'team_member') {
    // Finance permissions are restricted to actual tenant admin only
    if (permission.startsWith('finance.')) {
      return false;
    }

    // Check if permission is restricted
    if (isRestricted(userRole, permission)) {
      return false;
    }
    
    // Check if user has the permission
    return hasPermission(userRole, permission);
  }

  // For clients, very limited access
  if (userType === 'client') {
    const clientPermissions = ['applications.view', 'documents.view', 'messages.view'];
    return clientPermissions.includes(permission);
  }

  return false;
};

/**
 * Get user's effective permissions based on their type and role
 */
export const getUserPermissions = (userType: string, userRole: string): string[] => {
  if (userType === 'super_admin') {
    return Object.keys(PERMISSIONS);
  }

  if (userType === 'tenant_admin') {
    return Object.keys(PERMISSIONS); // Tenant admin has all permissions including finance
  }

  if (userType === 'team_member') {
    const rolePermissions = getRolePermissions(userRole);
    // Filter out finance permissions for team members
    return rolePermissions.filter(permission => !permission.startsWith('finance.'));
  }

  if (userType === 'client') {
    return ['applications.view', 'documents.view', 'messages.view'];
  }

  return [];
};
