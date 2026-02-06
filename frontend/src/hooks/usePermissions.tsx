/**
 * usePermissions Hook
 * Provides permission checking functionality for components
 */

import { useMemo } from 'react';
import { useAuthStore } from '../stores/auth-store';
import { 
  canAccess, 
  getUserPermissions, 
  isRestricted,
  getRoleInfo,
  getPermissionInfo 
} from '../config/rbac.config';

/**
 * Permission checking hook
 */
export const usePermissions = () => {
  const { user } = useAuthStore();

  const userType = user?.userType || '';
  const userRole = user?.role || '';

  /**
   * Check if user has a specific permission
   */
  const hasPermissionCheck = useMemo(() => {
    return (permission: string): boolean => {
      return canAccess(userType, userRole, permission);
    };
  }, [userType, userRole]);

  /**
   * Check if user has any of the specified permissions
   */
  const hasAnyPermission = useMemo(() => {
    return (permissions: string[]): boolean => {
      return permissions.some(permission => canAccess(userType, userRole, permission));
    };
  }, [userType, userRole]);

  /**
   * Check if user has all of the specified permissions
   */
  const hasAllPermissions = useMemo(() => {
    return (permissions: string[]): boolean => {
      return permissions.every(permission => canAccess(userType, userRole, permission));
    };
  }, [userType, userRole]);

  /**
   * Check if user is restricted from a specific permission
   */
  const isRestrictedFrom = useMemo(() => {
    return (permission: string): boolean => {
      if (userType === 'super_admin' || userType === 'tenant_admin') {
        return false;
      }
      return isRestricted(userRole, permission);
    };
  }, [userType, userRole]);

  /**
   * Get user's effective permissions
   */
  const userPermissions = useMemo(() => {
    return getUserPermissions(userType, userRole);
  }, [userType, userRole]);

  /**
   * Get role information
   */
  const roleInfo = useMemo(() => {
    return getRoleInfo(userRole);
  }, [userRole]);

  /**
   * Check if user can access a specific category of features
   */
  const canAccessCategory = useMemo(() => {
    return (category: 'client' | 'team' | 'system' | 'reports' | 'documents' | 'settings'): boolean => {
      const categoryPermissions = userPermissions.filter(perm => {
        const permInfo = getPermissionInfo(perm);
        return permInfo?.category === category;
      });
      return categoryPermissions.length > 0;
    };
  }, [userPermissions]);

  /**
   * Check if user can perform a specific action level
   */
  const canPerformAction = useMemo(() => {
    return (level: 'read' | 'write' | 'delete' | 'admin'): boolean => {
      const levelPermissions = userPermissions.filter(perm => {
        const permInfo = getPermissionInfo(perm);
        return permInfo?.level === level;
      });
      return levelPermissions.length > 0;
    };
  }, [userPermissions]);

  /**
   * Get permissions for a specific category
   */
  const getCategoryPermissions = useMemo(() => {
    return (category: 'client' | 'team' | 'system' | 'reports' | 'documents' | 'settings'): string[] => {
      return userPermissions.filter(perm => {
        const permInfo = getPermissionInfo(perm);
        return permInfo?.category === category;
      });
    };
  }, [userPermissions]);

  /**
   * Check if user is admin (has admin level permissions)
   */
  const isAdmin = useMemo(() => {
    return userType === 'super_admin' || userType === 'tenant_admin' || userRole === 'admin';
  }, [userType, userRole]);

  /**
   * Check if user is specialist (visa or work permit specialist)
   */
  const isSpecialist = useMemo(() => {
    return userRole === 'visa_specialist' || userRole === 'work_permit_specialist';
  }, [userRole]);

  /**
   * Check if user is case manager
   */
  const isCaseManager = useMemo(() => {
    return userRole === 'case_manager';
  }, [userRole]);

  /**
   * Check if user can access finance features
   */
  const canAccessFinance = useMemo(() => {
    return hasPermissionCheck('finance.view');
  }, [hasPermissionCheck]);

  return {
    // Permission checks
    hasPermission: hasPermissionCheck,
    hasAnyPermission,
    hasAllPermissions,
    isRestrictedFrom,
    canAccessFinance,
    
    // User info
    userPermissions,
    roleInfo,
    isAdmin,
    isSpecialist,
    isCaseManager,
    
    // Category and level checks
    canAccessCategory,
    canPerformAction,
    getCategoryPermissions,
    
    // Raw data
    userType,
    userRole
  };
};

/**
 * Higher-order component for permission-based rendering
 */
export const withPermission = (
  Component: React.ComponentType<any>,
  requiredPermission: string | string[],
  fallback?: React.ComponentType<any>
) => {
  return (props: any) => {
    const { hasPermission, hasAnyPermission } = usePermissions();
    
    const hasRequiredPermission = Array.isArray(requiredPermission)
      ? hasAnyPermission(requiredPermission)
      : hasPermission(requiredPermission);
    
    if (!hasRequiredPermission) {
      if (fallback) {
        const FallbackComponent = fallback;
        return <FallbackComponent {...props} />;
      }
      return null;
    }
    
    return <Component {...props} />;
  };
};

/**
 * Permission-based conditional rendering hook
 */
export const useConditionalRender = () => {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermissions();
  
  return {
    /**
     * Render component if user has permission
     */
    ifHasPermission: (permission: string, component: React.ReactNode, fallback?: React.ReactNode) => {
      return hasPermission(permission) ? component : (fallback || null);
    },
    
    /**
     * Render component if user has any of the permissions
     */
    ifHasAnyPermission: (permissions: string[], component: React.ReactNode, fallback?: React.ReactNode) => {
      return hasAnyPermission(permissions) ? component : (fallback || null);
    },
    
    /**
     * Render component if user has all permissions
     */
    ifHasAllPermissions: (permissions: string[], component: React.ReactNode, fallback?: React.ReactNode) => {
      return hasAllPermissions(permissions) ? component : (fallback || null);
    }
  };
};
