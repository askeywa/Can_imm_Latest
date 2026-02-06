/**
 * Tenant Admin Routes
 * Handles team member and client management with proper tenant isolation
 * 
 * @module routes/tenant-admin
 */

import { Router } from 'express';
import { authenticateToken, requireTenantAdmin, auditLog, viewAsMiddleware } from '../middleware/auth.middleware';
import { checkResourceOwnership, enforceTenantIsolation } from '../middleware/authorization.middleware';
import { requireRBACPermission } from '../middleware/rbac.middleware';
import { validate } from '../middleware/zod.middleware';
import { cacheConfigs, createCacheInvalidationMiddleware } from '../middleware/cache.middleware';
import { TenantAdminController } from '../features/tenant-admin/tenant-admin.controller';
import {
  createTeamMemberSchema,
  updateTeamMemberSchema,
  teamMemberIdSchema,
  createClientSchema
} from '../features/tenant-admin/tenant-admin.schemas';

const router = Router();

/**
 * Tenant Admin Routes
 * All routes require tenant admin authentication
 * All routes are automatically tenant-isolated
 */

/**
 * @route   GET /api/v1/tenant-admin/team-members
 * @desc    Get all team members for tenant
 * @access  Tenant Admin Only
 */
router.get('/team-members',
  cacheConfigs.tenantSpecific, // Cache tenant-specific team members for 5 minutes
  authenticateToken,
  viewAsMiddleware, // Allow Super Admin to view as tenant admin
  requireTenantAdmin,
  enforceTenantIsolation(),
  auditLog('team_members.list', 'TenantTeamMember'),
  TenantAdminController.getTeamMembers
);

/**
 * @route   POST /api/v1/tenant-admin/team-members
 * @desc    Create new team member
 * @access  Tenant Admin Only
 */
router.post('/team-members',
  createCacheInvalidationMiddleware(['cache:GET:/api/v1/tenant-admin/team-members*']), // Invalidate team member caches
  authenticateToken,
  requireTenantAdmin,
  validate(createTeamMemberSchema),
  auditLog('team_members.create', 'TenantTeamMember'),
  TenantAdminController.createTeamMember
);

/**
 * @route   PUT /api/v1/tenant-admin/team-members/:id
 * @desc    Update team member
 * @access  Tenant Admin Only
 */
router.put('/team-members/:id',
  createCacheInvalidationMiddleware(['cache:GET:/api/v1/tenant-admin/team-members*']), // Invalidate team member caches
  authenticateToken,
  requireTenantAdmin,
  checkResourceOwnership('team_member'),
  validate(updateTeamMemberSchema),
  auditLog('team_members.update', 'TenantTeamMember'),
  TenantAdminController.updateTeamMember
);

/**
 * @route   DELETE /api/v1/tenant-admin/team-members/:id
 * @desc    Delete team member (soft delete)
 * @access  Tenant Admin Only
 */
router.delete('/team-members/:id',
  createCacheInvalidationMiddleware(['cache:GET:/api/v1/tenant-admin/team-members*']), // Invalidate team member caches
  authenticateToken,
  requireTenantAdmin,
  checkResourceOwnership('team_member'),
  validate(teamMemberIdSchema),
  auditLog('team_members.delete', 'TenantTeamMember'),
  TenantAdminController.deleteTeamMember
);

/**
 * @route   POST /api/v1/tenant-admin/team-members/:id/assign-clients
 * @desc    Assign/unassign clients to team member
 * @access  Tenant Admin Only
 */
router.post('/team-members/:id/assign-clients',
  createCacheInvalidationMiddleware(['cache:GET:/api/v1/tenant-admin/clients*', 'cache:GET:/api/v1/tenant-admin/team-members*']), // Invalidate client and team member caches
  authenticateToken,
  requireTenantAdmin,
  checkResourceOwnership('team_member'),
  auditLog('team_members.assign_clients', 'TenantTeamMember'),
  TenantAdminController.assignClients
);

/**
 * @route   GET /api/v1/tenant-admin/clients
 * @desc    Get all clients for tenant
 * @access  Tenant Admin Only
 */
router.get('/clients',
  cacheConfigs.tenantSpecific, // Cache tenant-specific clients for 5 minutes
  authenticateToken,
  viewAsMiddleware, // Allow Super Admin to view as tenant admin
  requireTenantAdmin,
  enforceTenantIsolation(),
  auditLog('clients.list', 'User'),
  TenantAdminController.getClients
);

/**
 * @route   POST /api/v1/tenant-admin/clients
 * @desc    Create new client
 * @access  Tenant Admin Only
 */
router.post('/clients',
  createCacheInvalidationMiddleware(['cache:GET:/api/v1/tenant-admin/clients*']), // Invalidate client caches
  authenticateToken,
  requireTenantAdmin,
  validate(createClientSchema),
  auditLog('clients.create', 'User'),
  TenantAdminController.createClient
);

/**
 * @route   DELETE /api/v1/tenant-admin/clients/:id
 * @desc    Delete client (soft delete)
 * @access  Tenant Admin Only
 */
router.delete('/clients/:id',
  createCacheInvalidationMiddleware(['cache:GET:/api/v1/tenant-admin/clients*']), // Invalidate client caches
  authenticateToken,
  requireTenantAdmin,
  checkResourceOwnership('client'),
  validate(teamMemberIdSchema), // Reuse the same schema for ID validation
  auditLog('clients.delete', 'User'),
  TenantAdminController.deleteClient
);

/**
 * @route   PUT /api/v1/tenant-admin/clients/:id/status
 * @desc    Update client status
 * @access  Tenant Admin Only
 */
router.put('/clients/:id/status',
  createCacheInvalidationMiddleware(['cache:GET:/api/v1/tenant-admin/clients*']), // Invalidate client caches
  authenticateToken,
  requireTenantAdmin,
  checkResourceOwnership('client'),
  auditLog('clients.update_status', 'User'),
  TenantAdminController.updateClientStatus
);

/**
 * @route   GET /api/v1/tenant-admin/analytics
 * @desc    Get tenant analytics
 * @access  Tenant Admin Only
 */
router.get('/analytics',
  cacheConfigs.short, // Cache analytics for 1 minute (frequently changing data)
  authenticateToken,
  requireTenantAdmin,
  auditLog('analytics.view_tenant', 'Analytics'),
  TenantAdminController.getTenantAnalytics
);

/**
 * @route   GET /api/v1/tenant-admin/finance
 * @desc    Get financial data and revenue information
 * @access  Tenant Admin Only (restricted from team members)
 */
router.get('/finance',
  cacheConfigs.tenantSpecific,
  authenticateToken,
  viewAsMiddleware,
  requireTenantAdmin,
  enforceTenantIsolation(),
  requireRBACPermission('finance.view'),
  auditLog('finance.view', 'Finance'),
  TenantAdminController.getFinanceData
);

export default router;