/**
 * Centralized Route Configuration
 * Single source of truth for all application routes
 * 
 * Following CORE-CRITICAL Rules:
 * - Rule 9: TypeScript strict (no 'any')
 * - Dynamic route discovery for Super Admin "View As" functionality
 */

import React from 'react';

// Lazy load components for better performance - using dynamic imports
const SuperAdminDashboard = React.lazy(() => import('../pages/SuperAdminDashboard'));
const TenantAdminDashboard = React.lazy(() => import('../pages/tenant-admin/EnhancedTenantAdminDashboard'));
const TeamMemberDashboard = React.lazy(() => import('../pages/TeamMemberDashboard'));
const ClientDashboard = React.lazy(() => import('../pages/ClientDashboard'));

// Super Admin Pages - lazy loaded
const TenantsPage = React.lazy(() => import('../pages/super-admin/TenantsPage'));
const SubscriptionPlansPage = React.lazy(() => import('../pages/super-admin/SubscriptionPlansPage'));
const AuditLogPage = React.lazy(() => import('../pages/super-admin/AuditLogPage'));
const SystemHealthPage = React.lazy(() => import('../pages/super-admin/SystemHealthPage'));
const AnalyticsPage = React.lazy(() => import('../pages/super-admin/AnalyticsPage'));
const SuperAdminSettingsPage = React.lazy(() => import('../pages/super-admin/SettingsPage'));

// Tenant Admin Pages - lazy loaded
const TeamMembersPage = React.lazy(() => import('../pages/tenant-admin/TeamMembersPage'));
const ClientsPage = React.lazy(() => import('../pages/tenant-admin/ClientsPage'));
const ReportsPage = React.lazy(() => import('../pages/tenant-admin/ReportsPage'));
const TenantDocumentsPage = React.lazy(() => import('../pages/tenant-admin/DocumentsPage'));
const NotificationsPage = React.lazy(() => import('../pages/tenant-admin/NotificationsPage'));
const TenantAdminSettingsPage = React.lazy(() => import('../pages/tenant-admin/SettingsPage'));
const BrandingSettingsPage = React.lazy(() => import('../pages/tenant-admin/BrandingSettingsPage'));
const FinancePage = React.lazy(() => import('../pages/tenant-admin/FinancePage'));

// Team Member Pages - lazy loaded
const AssignedClientsPage = React.lazy(() => import('../pages/team-member/AssignedClientsPage'));
const TasksPage = React.lazy(() => import('../pages/team-member/TasksPage'));
const TeamMemberProfilePage = React.lazy(() => import('../pages/team-member/ProfilePage'));
const TeamMemberDocumentsPage = React.lazy(() => import('../pages/team-member/DocumentsPage'));

// Client Pages - lazy loaded
const DocumentsPage = React.lazy(() => import('../pages/client/DocumentsPage'));
const ClientProfilePage = React.lazy(() => import('../pages/client/ProfilePage'));
const MessagesPage = React.lazy(() => import('../pages/client/MessagesPage'));

// New Client Pages - lazy loaded
const VisaHistoryPage = React.lazy(() => import('../pages/client/VisaHistoryPage'));
const PersonalInfoPage = React.lazy(() => import('../pages/client/PersonalInfoPage'));
const DependentsInfoPage = React.lazy(() => import('../pages/client/DependentsInfoPage'));
const FamilyInfoPage = React.lazy(() => import('../pages/client/FamilyInfoPage'));

/**
 * User Type Definition
 */
export type UserType = 'super_admin' | 'tenant_admin' | 'team_member' | 'client';

/**
 * Route Configuration Interface
 */
export interface RouteConfig {
  path: string;
  label: string;
  icon: string; // Icon name from heroicons
  component: React.LazyExoticComponent<React.ComponentType>;
  contentComponent?: string; // Content component name for Super Admin view (without layout)
  userTypes: UserType[]; // Which user types can access this route
  superAdminViewable: boolean; // Can Super Admin view this for other users
  hideFromNav?: boolean; // Hide from navigation menu
  requiresSensitiveDataMask?: boolean; // Should mask sensitive data in Super Admin view
  description?: string; // Route description for documentation
}

/**
 * All Application Routes
 * This is the single source of truth for routing
 */
export const APP_ROUTES: RouteConfig[] = [
  // ========================================
  // SUPER ADMIN ROUTES
  // ========================================
  {
    path: '/super-admin/dashboard',
    label: 'Dashboard',
    icon: 'HomeIcon',
    component: SuperAdminDashboard,
    userTypes: ['super_admin'],
    superAdminViewable: false,
    description: 'Super Admin main dashboard'
  },
  {
    path: '/super-admin/tenants',
    label: 'Tenants',
    icon: 'BuildingOfficeIcon',
    component: TenantsPage,
    userTypes: ['super_admin'],
    superAdminViewable: false,
    description: 'Manage all tenants in the system'
  },
  {
    path: '/super-admin/subscription-plans',
    label: 'Subscription Plans',
    icon: 'CreditCardIcon',
    component: SubscriptionPlansPage,
    userTypes: ['super_admin'],
    superAdminViewable: false,
    description: 'Manage subscription plans'
  },
  {
    path: '/super-admin/audit-logs',
    label: 'Audit Logs',
    icon: 'DocumentTextIcon',
    component: AuditLogPage,
    userTypes: ['super_admin'],
    superAdminViewable: false,
    description: 'View system audit logs'
  },
  {
    path: '/super-admin/system-health',
    label: 'System Health',
    icon: 'CpuChipIcon',
    component: SystemHealthPage,
    userTypes: ['super_admin'],
    superAdminViewable: false,
    description: 'Monitor system health and performance'
  },
  {
    path: '/super-admin/analytics',
    label: 'Analytics',
    icon: 'ChartBarIcon',
    component: AnalyticsPage,
    userTypes: ['super_admin'],
    superAdminViewable: false,
    description: 'System-wide analytics and insights'
  },
  {
    path: '/super-admin/settings',
    label: 'Settings',
    icon: 'Cog6ToothIcon',
    component: SuperAdminSettingsPage,
    userTypes: ['super_admin'],
    superAdminViewable: false,
    description: 'System settings and configuration'
  },

  // ========================================
  // TENANT ADMIN ROUTES
  // ========================================
  {
    path: '/tenant-admin/dashboard',
    label: 'Dashboard',
    icon: 'HomeIcon',
    component: TenantAdminDashboard,
    contentComponent: 'TenantAdminDashboardContent',
    userTypes: ['tenant_admin', 'super_admin'],
    superAdminViewable: true,
    description: 'Tenant Admin dashboard'
  },
  {
    path: '/tenant-admin/team-members',
    label: 'Team Members',
    icon: 'UserGroupIcon',
    component: TeamMembersPage,
    contentComponent: 'TenantAdminTeamMembersContent',
    userTypes: ['tenant_admin', 'super_admin'],
    superAdminViewable: true,
    description: 'Manage team members'
  },
  {
    path: '/tenant-admin/clients',
    label: 'Clients',
    icon: 'UsersIcon',
    component: ClientsPage,
    contentComponent: 'TenantAdminClientsContent',
    userTypes: ['tenant_admin', 'super_admin'],
    superAdminViewable: true,
    description: 'Manage clients'
  },
  {
    path: '/tenant-admin/reports',
    label: 'Reports',
    icon: 'ChartBarIcon',
    component: ReportsPage,
    contentComponent: 'TenantAdminReportsContent',
    userTypes: ['tenant_admin', 'super_admin'],
    superAdminViewable: true,
    description: 'View reports and analytics'
  },
  {
    path: '/tenant-admin/documents',
    label: 'Documents',
    icon: 'DocumentTextIcon',
    component: TenantDocumentsPage,
    contentComponent: 'TenantAdminDocumentsContent',
    userTypes: ['tenant_admin', 'super_admin'],
    superAdminViewable: true,
    description: 'Document management'
  },
  {
    path: '/tenant-admin/notifications',
    label: 'Notifications',
    icon: 'BellIcon',
    component: NotificationsPage,
    contentComponent: 'TenantAdminNotificationsContent',
    userTypes: ['tenant_admin', 'super_admin'],
    superAdminViewable: true,
    description: 'Notification settings'
  },
  {
    path: '/tenant-admin/branding',
    label: 'Branding',
    icon: 'SwatchIcon',
    component: BrandingSettingsPage,
    contentComponent: 'TenantAdminBrandingContent',
    userTypes: ['tenant_admin', 'super_admin'],
    superAdminViewable: true,
    description: 'Customize tenant branding'
  },
  {
    path: '/tenant-admin/finance',
    label: 'Finance',
    icon: 'CurrencyDollarIcon',
    component: FinancePage,
    contentComponent: 'TenantAdminFinanceContent',
    userTypes: ['tenant_admin'], // Only tenant_admin, not super_admin
    superAdminViewable: false,
    requiresSensitiveDataMask: true,
    description: 'Financial data, revenue, and billing information'
  },
  {
    path: '/tenant-admin/settings',
    label: 'Settings',
    icon: 'Cog6ToothIcon',
    component: TenantAdminSettingsPage,
    contentComponent: 'TenantAdminSettingsContent',
    userTypes: ['tenant_admin', 'super_admin'],
    superAdminViewable: true,
    requiresSensitiveDataMask: true,
    description: 'Tenant settings and configuration'
  },

  // ========================================
  // TEAM MEMBER ROUTES
  // ========================================
  {
    path: '/team-member/dashboard',
    label: 'Dashboard',
    icon: 'HomeIcon',
    component: TeamMemberDashboard,
    contentComponent: 'TeamMemberDashboardContent',
    userTypes: ['team_member', 'super_admin'],
    superAdminViewable: true,
    description: 'Team member dashboard'
  },
  {
    path: '/team-member/assigned-clients',
    label: 'My Clients',
    icon: 'UsersIcon',
    component: AssignedClientsPage,
    contentComponent: 'AssignedClientsContent',
    userTypes: ['team_member', 'super_admin'],
    superAdminViewable: true,
    description: 'View assigned clients'
  },
  {
    path: '/team-member/tasks',
    label: 'My Tasks',
    icon: 'ClipboardDocumentListIcon',
    component: TasksPage,
    contentComponent: 'TasksContent',
    userTypes: ['team_member', 'super_admin'],
    superAdminViewable: true,
    description: 'View and manage tasks'
  },
  {
    path: '/team-member/documents',
    label: 'Documents',
    icon: 'DocumentTextIcon',
    component: TeamMemberDocumentsPage,
    contentComponent: 'TeamMemberDocumentsContent',
    userTypes: ['team_member', 'super_admin'],
    superAdminViewable: true,
    description: 'Document management'
  },
  {
    path: '/team-member/profile',
    label: 'Profile',
    icon: 'UserCircleIcon',
    component: TeamMemberProfilePage,
    contentComponent: 'TeamMemberProfileContent',
    userTypes: ['team_member', 'super_admin'],
    superAdminViewable: true,
    requiresSensitiveDataMask: true,
    description: 'Team member profile'
  },

  // ========================================
  // CLIENT ROUTES
  // ========================================
  {
    path: '/client/dashboard',
    label: 'Dashboard',
    icon: 'HomeIcon',
    component: ClientDashboard,
    contentComponent: 'ClientDashboardContent',
    userTypes: ['client', 'super_admin'],
    superAdminViewable: true,
    description: 'Client dashboard'
  },
  {
    path: '/client/documents',
    label: 'Documents',
    icon: 'ClipboardDocumentListIcon',
    component: DocumentsPage,
    contentComponent: 'DocumentsContent',
    userTypes: ['client', 'super_admin'],
    superAdminViewable: true,
    description: 'Upload and manage documents'
  },
  {
    path: '/client/messages',
    label: 'Messages',
    icon: 'BellIcon',
    component: MessagesPage,
    contentComponent: 'MessagesContent',
    userTypes: ['client', 'super_admin'],
    superAdminViewable: true,
    description: 'Message center'
  },
  {
    path: '/client/profile',
    label: 'Profile',
    icon: 'UserCircleIcon',
    component: ClientProfilePage,
    contentComponent: 'ProfileContent',
    userTypes: ['client', 'super_admin'],
    superAdminViewable: true,
    requiresSensitiveDataMask: true,
    description: 'Client profile and settings'
  },
  {
    path: '/client/visa-history',
    label: 'Visa History',
    icon: 'DocumentTextIcon',
    component: VisaHistoryPage,
    contentComponent: 'VisaHistoryContent',
    userTypes: ['client', 'super_admin'],
    superAdminViewable: true,
    description: 'Track visa applications and status'
  },
  {
    path: '/client/personal-info',
    label: 'Personal Info',
    icon: 'UserIcon',
    component: PersonalInfoPage,
    contentComponent: 'PersonalInfoContent',
    userTypes: ['client', 'super_admin'],
    superAdminViewable: true,
    requiresSensitiveDataMask: true,
    description: 'Personal details, education, work experience, and travel history'
  },
  {
    path: '/client/dependents-info',
    label: 'Dependents Info',
    icon: 'UserGroupIcon',
    component: DependentsInfoPage,
    contentComponent: 'DependentsInfoContent',
    userTypes: ['client', 'super_admin'],
    superAdminViewable: true,
    requiresSensitiveDataMask: true,
    description: 'Dependent family members information'
  },
  {
    path: '/client/family-info',
    label: 'Family Info',
    icon: 'HomeIcon',
    component: FamilyInfoPage,
    contentComponent: 'FamilyInfoContent',
    userTypes: ['client', 'super_admin'],
    superAdminViewable: true,
    description: 'Family background and relationships'
  },
];

/**
 * Get routes viewable by Super Admin for a specific user type
 */
export const getSuperAdminViewableRoutes = (targetUserType: UserType): RouteConfig[] => {
  return APP_ROUTES.filter(
    route => route.userTypes.includes(targetUserType) && route.superAdminViewable
  );
};

/**
 * Get routes viewable by Tenant Admin for a specific user type
 */
export const getTenantAdminViewableRoutes = (targetUserType: UserType): RouteConfig[] => {
  return APP_ROUTES.filter(
    route => route.userTypes.includes(targetUserType) && route.superAdminViewable
  );
};

/**
 * Get routes for a specific user type (for navigation)
 */
export const getRoutesForUserType = (userType: UserType): RouteConfig[] => {
  return APP_ROUTES.filter(
    route => route.userTypes.includes(userType) && !route.hideFromNav
  );
};

/**
 * Get route by path
 */
export const getRouteByPath = (path: string): RouteConfig | undefined => {
  return APP_ROUTES.find(route => route.path === path);
};

/**
 * Check if a route requires sensitive data masking for Super Admin
 */
export const requiresSensitiveDataMask = (path: string): boolean => {
  const route = getRouteByPath(path);
  return route?.requiresSensitiveDataMask || false;
};

