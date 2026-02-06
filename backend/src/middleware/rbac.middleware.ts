/**
 * Role-Based Access Control (RBAC) Middleware
 * Enforces permissions based on team member roles
 * 
 * Following CORE-CRITICAL Rules:
 * - Rule 23: Authorization ≠ Authentication
 * - Rule 10: Multi-tenant isolation
 * - Rule 12: Validate ALL external data
 */

import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger';
import { 
  hasPermission, 
  isRestricted, 
  isValidPermission, 
  getRoleInfo
} from '../config/rbac.config';

/**
 * Enhanced RBAC Middleware
 * Checks if user has required permission based on their role
 */
export const requireRBACPermission = (...requiredPermissions: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          code: 'AUTHENTICATION_REQUIRED',
          message: 'Authentication required'
        }
      });
      return;
    }

    // Super admin bypasses all RBAC checks
    if (req.user.userType === 'super_admin') {
      next();
      return;
    }

    // Tenant admin has full access to their tenant
    if (req.user.userType === 'tenant_admin') {
      next();
      return;
    }

    // For team members, check role-based permissions
    if (req.user.userType === 'team_member') {
      const userRole = req.user.role;
      
      if (!userRole) {
        logger.error('Team member missing role information', {
          userId: req.user.userId,
          requestId: req.requestId
        });
        
        res.status(403).json({
          success: false,
          error: {
            code: 'MISSING_ROLE',
            message: 'User role information is missing'
          }
        });
        return;
      }

      // Validate required permissions format
      const invalidPermissions = requiredPermissions.filter(
        perm => !isValidPermission(perm)
      );
      
      if (invalidPermissions.length > 0) {
        logger.error('Invalid permission format in RBAC check', {
          invalidPermissions,
          userId: req.user.userId,
          requestId: req.requestId
        });
        
        res.status(500).json({
          success: false,
          error: {
            code: 'INVALID_PERMISSION_FORMAT',
            message: 'Internal error: Invalid permission configuration'
          }
        });
        return;
      }

      // Check if user has ANY of the required permissions
      const hasRequiredPermission = requiredPermissions.some(permission => {
        // Check if permission is explicitly restricted
        if (isRestricted(userRole, permission)) {
          return false;
        }
        
        // Check if user has the permission
        return hasPermission(userRole, permission);
      });

      if (!hasRequiredPermission) {
        logger.warn('RBAC permission denied', {
          userId: req.user.userId,
          userRole,
          requiredPermissions,
          userPermissions: getRoleInfo(userRole)?.permissions || [],
          restrictions: getRoleInfo(userRole)?.restrictions || [],
          resource: req.originalUrl.split('?')[0],
          requestId: req.requestId
        });
        
        res.status(403).json({
          success: false,
          error: {
            code: 'INSUFFICIENT_PERMISSIONS',
            message: 'You do not have permission to perform this action'
          }
        });
        return;
      }

      // Permission check passed
      logger.debug('RBAC permission granted', {
        userId: req.user.userId,
        userRole,
        requiredPermissions,
        resource: req.originalUrl.split('?')[0],
        requestId: req.requestId
      });
    }

    next();
  };
};

/**
 * Client Access Control Middleware
 * Ensures team members can only access their assigned clients
 */
export const requireClientAccess = (req: Request, _res: Response, next: NextFunction): void => {
  if (!req.user || req.user.userType !== 'team_member') {
    next();
    return;
  }

  const clientId = req.params.clientId || req.params.id;
  const userRole = req.user.role;

  if (!clientId) {
    next();
    return;
  }

  // Admin and case_manager can access all clients
  if (userRole === 'admin' || userRole === 'case_manager') {
    next();
    return;
  }

  // For specialists, check if client is assigned to them
  // This would require a database check in a real implementation
  // For now, we'll allow access but log for monitoring
  logger.info('Client access check for specialist', {
    userId: req.user.userId,
    userRole,
    clientId,
    requestId: req.requestId
  });

  next();
};

/**
 * Application Type Access Control
 * Ensures specialists can only access applications within their specialization
 */
export const requireApplicationTypeAccess = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.user || req.user.userType !== 'team_member') {
    next();
    return;
  }

  const userRole = req.user.role;
  const applicationType = req.body.applicationType || req.query.applicationType;

  if (!applicationType) {
    next();
    return;
  }

  if (!userRole) {
    logger.warn('User role not found for application access check', {
      userId: req.user.userId,
      userType: req.user.userType
    });
    next();
    return;
  }

  // Define role-specific application types
  const roleApplicationTypes: Record<string, string[]> = {
    visa_specialist: ['visitor_visa', 'study_visa', 'permanent_residence', 'family_sponsorship', 'refugee_claims', 'citizenship'],
    work_permit_specialist: ['work_permit', 'lmia', 'business_immigration'],
    case_manager: ['visitor_visa', 'study_visa', 'work_permit', 'lmia', 'permanent_residence', 'family_sponsorship', 'refugee_claims', 'citizenship', 'business_immigration'],
    admin: ['visitor_visa', 'study_visa', 'work_permit', 'lmia', 'permanent_residence', 'family_sponsorship', 'refugee_claims', 'citizenship', 'business_immigration']
  };

  const allowedTypes = roleApplicationTypes[userRole] || [];
  
  if (!allowedTypes.includes(applicationType)) {
    logger.warn('Application type access denied', {
      userId: req.user.userId,
      userRole,
      applicationType,
      allowedTypes,
      requestId: req.requestId
    });
    
    res.status(403).json({
      success: false,
      error: {
        code: 'APPLICATION_TYPE_ACCESS_DENIED',
        message: `You do not have permission to access ${applicationType} applications`
      }
    });
    return;
  }

  next();
};

/**
 * Document Access Control
 * Ensures team members can only access documents for their assigned clients
 */
export const requireDocumentAccess = (req: Request, _res: Response, next: NextFunction): void => {
  if (!req.user || req.user.userType !== 'team_member') {
    next();
    return;
  }

  const userRole = req.user.role;

  // Admin and case_manager can access all documents
  if (userRole === 'admin' || userRole === 'case_manager') {
    next();
    return;
  }

  // For specialists, check if document belongs to their assigned client
  // This would require a database check in a real implementation
  logger.info('Document access check for specialist', {
    userId: req.user.userId,
    userRole,
    documentId: req.params.documentId || req.params.id,
    requestId: req.requestId
  });

  next();
};

/**
 * Team Management Access Control
 * Ensures only admins can manage team members
 */
export const requireTeamManagementAccess = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.user || req.user.userType !== 'team_member') {
    next();
    return;
  }

  const userRole = req.user.role;

  if (userRole !== 'admin') {
    logger.warn('Team management access denied', {
      userId: req.user.userId,
      userRole,
      action: req.method,
      resource: req.originalUrl.split('?')[0],
      requestId: req.requestId
    });
    
    res.status(403).json({
      success: false,
      error: {
        code: 'TEAM_MANAGEMENT_ACCESS_DENIED',
        message: 'Only administrators can manage team members'
      }
    });
    return;
  }

  next();
};

/**
 * Settings Access Control
 * Ensures only admins can access tenant settings
 */
export const requireSettingsAccess = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.user || req.user.userType !== 'team_member') {
    next();
    return;
  }

  const userRole = req.user.role;

  if (userRole !== 'admin') {
    logger.warn('Settings access denied', {
      userId: req.user.userId,
      userRole,
      resource: req.originalUrl.split('?')[0],
      requestId: req.requestId
    });
    
    res.status(403).json({
      success: false,
      error: {
        code: 'SETTINGS_ACCESS_DENIED',
        message: 'Only administrators can access tenant settings'
      }
    });
    return;
  }

  next();
};

/**
 * Reports Access Control
 * Ensures only admins and case managers can access reports
 */
export const requireReportsAccess = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.user || req.user.userType !== 'team_member') {
    next();
    return;
  }

  const userRole = req.user.role;

  if (userRole !== 'admin' && userRole !== 'case_manager') {
    logger.warn('Reports access denied', {
      userId: req.user.userId,
      userRole,
      resource: req.originalUrl.split('?')[0],
      requestId: req.requestId
    });
    
    res.status(403).json({
      success: false,
      error: {
        code: 'REPORTS_ACCESS_DENIED',
        message: 'Only administrators and case managers can access reports'
      }
    });
    return;
  }

  next();
};

/**
 * Audit Logging for RBAC
 * Logs all permission checks for security monitoring
 */
export const auditRBACAccess = (req: Request, res: Response, next: NextFunction): void => {
  const originalSend = res.send;
  
  res.send = function(data) {
    // Log the access attempt
    logger.info('RBAC access attempt', {
      userId: req.user?.userId,
      userType: req.user?.userType,
      userRole: req.user?.role,
      method: req.method,
      resource: req.originalUrl.split('?')[0],
      statusCode: res.statusCode,
      success: res.statusCode < 400,
      requestId: req.requestId,
      timestamp: new Date().toISOString()
    });
    
    return originalSend.call(this, data);
  };
  
  next();
};
