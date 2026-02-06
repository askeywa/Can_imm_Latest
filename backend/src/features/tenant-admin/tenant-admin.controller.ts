/**
 * Tenant Admin Controller
 * Handles team member and client management operations
 * 
 * Following CORE-CRITICAL Rules:
 * - Rule 1: No console.log (using logger)
 * - Rule 9: TypeScript strict (no 'any')
 * - Rule 10: Multi-tenant isolation
 */

import { Request, Response } from 'express';
import { TenantAdminService } from './tenant-admin.service';
import { ValidationUtils } from '../../utils/validation.utils';
import logger from '../../utils/logger';

/**
 * Tenant Admin Controller
 */
export class TenantAdminController {
  /**
   * Get all team members
   * GET /api/v1/tenant-admin/team-members
   */
  static async getTeamMembers(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = req.user?.tenantId;

      if (!tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'TENANT_ID_MISSING',
            message: 'Tenant ID is required'
          }
        });
        return;
      }

      const teamMembers = await TenantAdminService.getTeamMembers(tenantId);

      res.status(200).json({
        success: true,
        data: {
          teamMembers,
          count: teamMembers.length
        }
      });
    } catch (error) {
      logger.error('Get team members failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
        tenantId: req.user?.tenantId
      });

      res.status(500).json({
        success: false,
        error: {
          code: 'TEAM_MEMBERS_FETCH_FAILED',
          message: 'Failed to fetch team members'
        }
      });
    }
  }

  /**
   * Create new team member
   * POST /api/v1/tenant-admin/team-members
   */
  static async createTeamMember(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = req.user?.tenantId;

      if (!tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'TENANT_ID_MISSING',
            message: 'Tenant ID is required'
          }
        });
        return;
      }

      const teamMember = await TenantAdminService.createTeamMember(tenantId, req.body);

      logger.info('Team member created successfully', {
        teamMemberId: teamMember.id,
        tenantId,
        createdBy: req.user?.userId
      });

      res.status(201).json({
        success: true,
        data: {
          teamMember,
          message: 'Team member created successfully'
        }
      });
    } catch (error) {
      logger.error('Create team member failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
        tenantId: req.user?.tenantId
      });

      const statusCode = error instanceof Error && error.message.includes('exists') ? 409 : 500;

      res.status(statusCode).json({
        success: false,
        error: {
          code: statusCode === 409 ? 'TEAM_MEMBER_EXISTS' : 'TEAM_MEMBER_CREATION_FAILED',
          message: error instanceof Error ? error.message : 'Failed to create team member'
        }
      });
    }
  }

  /**
   * Update team member
   * PUT /api/v1/tenant-admin/team-members/:id
   */
  static async updateTeamMember(req: Request, res: Response): Promise<void> {
    try {
      const id = ValidationUtils.validateObjectId(req.params.id, 'Team Member ID');
      const tenantId = req.user?.tenantId;

      if (!tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'TENANT_ID_MISSING',
            message: 'Tenant ID is required'
          }
        });
        return;
      }

      const teamMember = await TenantAdminService.updateTeamMember(tenantId, id, req.body);

      if (!teamMember) {
        res.status(404).json({
          success: false,
          error: {
            code: 'TEAM_MEMBER_NOT_FOUND',
            message: 'Team member not found'
          }
        });
        return;
      }

      logger.info('Team member updated successfully', {
        teamMemberId: id,
        tenantId,
        updatedBy: req.user?.userId
      });

      res.status(200).json({
        success: true,
        data: {
          teamMember,
          message: 'Team member updated successfully'
        }
      });
    } catch (error) {
      logger.error('Update team member failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
        teamMemberId: req.params.id,
        tenantId: req.user?.tenantId
      });

      res.status(500).json({
        success: false,
        error: {
          code: 'TEAM_MEMBER_UPDATE_FAILED',
          message: 'Failed to update team member'
        }
      });
    }
  }

  /**
   * Delete team member (soft delete)
   * DELETE /api/v1/tenant-admin/team-members/:id
   */
  static async deleteTeamMember(req: Request, res: Response): Promise<void> {
    try {
      const id = ValidationUtils.validateObjectId(req.params.id, 'Team Member ID');
      const tenantId = req.user?.tenantId;

      if (!tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'TENANT_ID_MISSING',
            message: 'Tenant ID is required'
          }
        });
        return;
      }

      const result = await TenantAdminService.deleteTeamMember(tenantId, id);

      if (!result) {
        res.status(404).json({
          success: false,
          error: {
            code: 'TEAM_MEMBER_NOT_FOUND',
            message: 'Team member not found'
          }
        });
        return;
      }

      logger.info('Team member deleted successfully', {
        teamMemberId: id,
        tenantId,
        deletedBy: req.user?.userId
      });

      res.status(200).json({
        success: true,
        data: {
          message: 'Team member deleted successfully'
        }
      });
    } catch (error) {
      logger.error('Delete team member failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
        teamMemberId: req.params.id,
        tenantId: req.user?.tenantId
      });

      res.status(500).json({
        success: false,
        error: {
          code: 'TEAM_MEMBER_DELETION_FAILED',
          message: 'Failed to delete team member'
        }
      });
    }
  }

  /**
   * Assign/unassign clients to team member
   * POST /api/v1/tenant-admin/team-members/:id/assign-clients
   */
  static async assignClients(req: Request, res: Response): Promise<void> {
    try {
      const teamMemberId = ValidationUtils.validateObjectId(req.params.id, 'Team Member ID');
      const tenantId = req.user?.tenantId;

      if (!tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'TENANT_ID_MISSING',
            message: 'Tenant ID is required'
          }
        });
        return;
      }

      const { clientIds } = req.body;

      // Validate clientIds array
      if (!Array.isArray(clientIds)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_CLIENT_IDS',
            message: 'Client IDs must be an array'
          }
        });
        return;
      }

      // Validate each client ID
      const validatedClientIds = clientIds.map(id => 
        ValidationUtils.validateObjectId(id, 'Client ID')
      );

      const result = await TenantAdminService.assignClientsToTeamMember(
        tenantId,
        teamMemberId,
        validatedClientIds
      );

      if (!result) {
        res.status(404).json({
          success: false,
          error: {
            code: 'TEAM_MEMBER_NOT_FOUND',
            message: 'Team member not found'
          }
        });
        return;
      }

      logger.info('Clients assigned to team member successfully', {
        teamMemberId,
        tenantId,
        clientCount: validatedClientIds.length,
        updatedBy: req.user?.userId
      });

      res.status(200).json({
        success: true,
        data: {
          message: `Successfully assigned ${validatedClientIds.length} client(s) to team member`
        }
      });
    } catch (error) {
      logger.error('Assign clients failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
        teamMemberId: req.params.id,
        tenantId: req.user?.tenantId
      });

      res.status(500).json({
        success: false,
        error: {
          code: 'ASSIGN_CLIENTS_FAILED',
          message: 'Failed to assign clients to team member'
        }
      });
    }
  }

  /**
   * Get all clients
   * GET /api/v1/tenant-admin/clients
   */
  static async getClients(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = req.user?.tenantId;

      if (!tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'TENANT_ID_MISSING',
            message: 'Tenant ID is required'
          }
        });
        return;
      }

      const clients = await TenantAdminService.getClients(tenantId);

      res.status(200).json({
        success: true,
        data: {
          clients,
          count: clients.length
        }
      });
    } catch (error) {
      logger.error('Get clients failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
        tenantId: req.user?.tenantId
      });

      res.status(500).json({
        success: false,
        error: {
          code: 'CLIENTS_FETCH_FAILED',
          message: 'Failed to fetch clients'
        }
      });
    }
  }

  /**
   * Create new client
   * POST /api/v1/tenant-admin/clients
   */
  static async createClient(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = req.user?.tenantId;

      if (!tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'TENANT_ID_MISSING',
            message: 'Tenant ID is required'
          }
        });
        return;
      }

      const client = await TenantAdminService.createClient(tenantId, req.body);

      logger.info('Client created successfully', {
        clientId: client.id,
        tenantId,
        createdBy: req.user?.userId
      });

      res.status(201).json({
        success: true,
        data: {
          client,
          message: 'Client created successfully'
        }
      });
    } catch (error) {
      logger.error('Create client failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
        tenantId: req.user?.tenantId
      });

      const statusCode = error instanceof Error && error.message.includes('exists') ? 409 : 500;

      res.status(statusCode).json({
        success: false,
        error: {
          code: statusCode === 409 ? 'CLIENT_EXISTS' : 'CLIENT_CREATION_FAILED',
          message: error instanceof Error ? error.message : 'Failed to create client'
        }
      });
    }
  }

  /**
   * Delete client
   * DELETE /api/v1/tenant-admin/clients/:id
   */
  static async deleteClient(req: Request, res: Response): Promise<void> {
    try {
      const clientId = ValidationUtils.validateObjectId(req.params.id, 'Client ID');
      const tenantId = req.user?.tenantId;

      if (!tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'TENANT_ID_MISSING',
            message: 'Tenant ID is required'
          }
        });
        return;
      }

      const result = await TenantAdminService.deleteClient(tenantId, clientId);

      if (!result) {
        res.status(404).json({
          success: false,
          error: {
            code: 'CLIENT_NOT_FOUND',
            message: 'Client not found'
          }
        });
        return;
      }

      logger.info('Client deleted successfully', {
        clientId,
        tenantId,
        deletedBy: req.user?.userId
      });

      res.status(200).json({
        success: true,
        data: {
          message: 'Client deleted successfully'
        }
      });
    } catch (error) {
      logger.error('Delete client failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
        clientId: req.params.id,
        tenantId: req.user?.tenantId
      });

      res.status(500).json({
        success: false,
        error: {
          code: 'CLIENT_DELETION_FAILED',
          message: 'Failed to delete client'
        }
      });
    }
  }

  /**
   * Get tenant analytics
   * GET /api/v1/tenant-admin/analytics
   */
  static async getTenantAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = req.user?.tenantId;

      if (!tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'TENANT_ID_MISSING',
            message: 'Tenant ID is required'
          }
        });
        return;
      }

      const analytics = await TenantAdminService.getTenantAnalytics(tenantId);

      res.status(200).json({
        success: true,
        data: { analytics }
      });
    } catch (error) {
      logger.error('Get tenant analytics failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
        tenantId: req.user?.tenantId
      });

      res.status(500).json({
        success: false,
        error: {
          code: 'ANALYTICS_FETCH_FAILED',
          message: 'Failed to fetch analytics'
        }
      });
    }
  }

  /**
   * Update client status
   * PUT /api/v1/tenant-admin/clients/:id/status
   */
  static async updateClientStatus(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = req.user?.tenantId;
      const clientId = req.params.id;
      const { status } = req.body;

      if (!tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'TENANT_ID_MISSING',
            message: 'Tenant ID is required'
          }
        });
        return;
      }

      if (!clientId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'CLIENT_ID_MISSING',
            message: 'Client ID is required'
          }
        });
        return;
      }

      if (!status || !['active', 'inactive', 'pending', 'suspended'].includes(status)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_STATUS',
            message: 'Valid status is required (active, inactive, pending, suspended)'
          }
        });
        return;
      }

      const updatedClient = await TenantAdminService.updateClientStatus(tenantId, clientId, status);

      logger.info('Client status updated successfully', {
        clientId,
        tenantId,
        newStatus: status,
        updatedBy: req.user?.userId
      });

      res.status(200).json({
        success: true,
        data: {
          client: updatedClient,
          message: `Client status updated to ${status}`
        }
      });
    } catch (error) {
      logger.error('Update client status failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
        clientId: req.params.id,
        tenantId: req.user?.tenantId
      });

      res.status(500).json({
        success: false,
        error: {
          code: 'UPDATE_CLIENT_STATUS_FAILED',
          message: 'Failed to update client status'
        }
      });
    }
  }

  /**
   * Get financial data and revenue information
   * Restricted to tenant admins only (not team members)
   * GET /api/v1/tenant-admin/finance
   */
  static async getFinanceData(req: Request, res: Response): Promise<void> {
    try {
      const tenantId = req.user?.tenantId;

      if (!tenantId) {
        res.status(400).json({
          success: false,
          error: {
            code: 'TENANT_ID_MISSING',
            message: 'Tenant ID is required'
          }
        });
        return;
      }

      // Mock financial data for demonstration
      const financeData = {
        revenue: {
          monthly: 45000,
          yearly: 540000,
          growth: 12.5
        },
        clientFees: {
          total: 125000,
          pending: 15000,
          collected: 110000
        },
        expenses: {
          monthly: 25000,
          yearly: 300000,
          breakdown: {
            salaries: 180000,
            office: 60000,
            software: 30000,
            marketing: 30000
          }
        },
        profit: {
          monthly: 20000,
          yearly: 240000,
          margin: 44.4
        }
      };

      res.status(200).json({
        success: true,
        data: financeData
      });
    } catch (error) {
      logger.error('Get finance data failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
        tenantId: req.user?.tenantId
      });

      res.status(500).json({
        success: false,
        error: {
          code: 'FINANCE_FETCH_FAILED',
          message: 'Failed to fetch financial data'
        }
      });
    }
  }
}
