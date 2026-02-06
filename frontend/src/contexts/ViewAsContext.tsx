/**
 * ViewAs Context
 * Provides context for Super Admin "View As" functionality
 * 
 * Following CORE-CRITICAL Rules:
 * - Rule 2: Memory leak prevention (cleanup in useEffect)
 * - Rule 6: Error boundaries for all providers
 * - Rule 7: Use hooks, not direct store access
 * - Rule 9: TypeScript strict (no 'any')
 */

import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect, useMemo } from 'react';
import { UserType } from '../config/routes.config';
import { useToast } from './ToastContext';

/**
 * Constants for session storage and configuration
 */
const SESSION_KEYS = {
  VIEW_AS_MODE: 'viewAsMode',
  VIEWING_USER_ID: 'viewingUserId',
  VIEWING_USER_TYPE: 'viewingUserType',
  VIEWING_TENANT_ID: 'viewingTenantId',
  VIEWING_USER_NAME: 'viewingUserName',
  VIEWING_USER_EMAIL: 'viewingUserEmail',
  VIEW_AS_EXPIRES_AT: 'viewAsExpiresAt',
} as const;

const ERROR_MESSAGES = {
  INVALID_INPUT_TYPES: 'Invalid input types',
  INVALID_USER_ID_LENGTH: 'Invalid user ID length',
  INVALID_TENANT_ID_LENGTH: 'Invalid tenant ID length',
  INVALID_USER_NAME_LENGTH: 'Invalid user name length',
  INVALID_EMAIL_FORMAT: 'Invalid email format',
  INVALID_USER_TYPE: 'Invalid user type',
} as const;

// Session timeout: 4 hours
const VIEW_AS_SESSION_TIMEOUT_MS = 4 * 60 * 60 * 1000;

/**
 * ViewAs Context Type
 */
interface ViewAsContextType {
  // View mode state
  isViewAsMode: boolean;
  viewingUserId: string | null;
  viewingUserType: UserType | null;
  viewingTenantId: string | null;
  viewingUserName: string | null;
  viewingUserEmail: string | null;

  // Actions
  startViewAs: (userId: string, userType: UserType, tenantId: string, userName: string, userEmail: string) => void;
  stopViewAs: () => void;
  exitViewAsMode: () => void; // Alias for stopViewAs
  
  // Utility
  getEffectiveUserId: (fallbackUserId: string | undefined) => string | undefined;
  getEffectiveTenantId: (fallbackTenantId: string | undefined) => string | undefined;
}

/**
 * Default context value
 */
const defaultContextValue: ViewAsContextType = {
  isViewAsMode: false,
  viewingUserId: null,
  viewingUserType: null,
  viewingTenantId: null,
  viewingUserName: null,
  viewingUserEmail: null,
  startViewAs: () => {},
  stopViewAs: () => {},
  exitViewAsMode: () => {}, // Alias for stopViewAs
  getEffectiveUserId: (fallbackUserId) => fallbackUserId,
  getEffectiveTenantId: (fallbackTenantId) => fallbackTenantId,
};

/**
 * Create Context
 */
const ViewAsContext = createContext<ViewAsContextType>(defaultContextValue);

/**
 * ViewAs Provider Props
 */
interface ViewAsProviderProps {
  children: ReactNode;
}

/**
 * Input validation for view-as operation
 */
interface ValidationResult {
  valid: boolean;
  error?: string;
  data?: {
    userId: string;
    userType: UserType;
    tenantId: string;
    userName: string;
    userEmail: string;
  };
}

const validateViewAsInputs = (
  userId: string,
  userType: UserType,
  tenantId: string,
  userName: string,
  userEmail: string
): ValidationResult => {
  // Type checks
  if (typeof userId !== 'string' || typeof tenantId !== 'string' ||
      typeof userName !== 'string' || typeof userEmail !== 'string') {
    return { valid: false, error: ERROR_MESSAGES.INVALID_INPUT_TYPES };
  }

  // Length checks
  if (userId.length === 0 || userId.length > 100) {
    return { valid: false, error: ERROR_MESSAGES.INVALID_USER_ID_LENGTH };
  }
  if (tenantId.length === 0 || tenantId.length > 100) {
    return { valid: false, error: ERROR_MESSAGES.INVALID_TENANT_ID_LENGTH };
  }
  if (userName.length === 0 || userName.length > 200) {
    return { valid: false, error: ERROR_MESSAGES.INVALID_USER_NAME_LENGTH };
  }

  // Comprehensive email validation
  if (!userEmail || userEmail.length > 254) {
    return { valid: false, error: ERROR_MESSAGES.INVALID_EMAIL_FORMAT };
  }

  // Basic email regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(userEmail)) {
    return { valid: false, error: ERROR_MESSAGES.INVALID_EMAIL_FORMAT };
  }

  // Split and validate parts
  const [local, domain] = userEmail.split('@');
  
  // Local part validation
  if (!local || local.length > 64 || local.startsWith('.') || local.endsWith('.') || local.includes('..')) {
    return { valid: false, error: ERROR_MESSAGES.INVALID_EMAIL_FORMAT };
  }
  
  // Domain validation
  if (!domain || domain.length > 253 || domain.startsWith('-') || domain.endsWith('-') || domain.startsWith('.') || domain.endsWith('.')) {
    return { valid: false, error: ERROR_MESSAGES.INVALID_EMAIL_FORMAT };
  }
  
  // TLD validation
  const tld = domain.split('.').pop();
  if (!tld || tld.length < 2) {
    return { valid: false, error: ERROR_MESSAGES.INVALID_EMAIL_FORMAT };
  }

  // UserType validation
  const validTypes: UserType[] = ['super_admin', 'tenant_admin', 'team_member', 'client'];
  if (!validTypes.includes(userType)) {
    return { valid: false, error: ERROR_MESSAGES.INVALID_USER_TYPE };
  }

  return {
    valid: true,
    data: {
      userId: userId.trim(),
      userType,
      tenantId: tenantId.trim(),
      userName: userName.trim(),
      userEmail: userEmail.trim().toLowerCase(),
    }
  };
};

/**
 * Validate sessionStorage values
 */
const isValidStoredState = (
  userId: string | null,
  userType: string | null,
  tenantId: string | null,
  userName: string | null,
  userEmail: string | null
): boolean => {
  // Check all values exist
  if (!userId || !userType || !tenantId || !userName || !userEmail) {
    return false;
  }

  // Validate userType
  const validTypes = ['super_admin', 'tenant_admin', 'team_member', 'client'];
  if (!validTypes.includes(userType)) {
    return false;
  }

  // Validate lengths
  if (userId.length > 100 || tenantId.length > 100 || userName.length > 200) {
    return false;
  }

  // Validate email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(userEmail)) {
    return false;
  }

  return true;
};

/**
 * Clear view-as sessionStorage
 */
const clearViewAsStorage = (): void => {
  sessionStorage.removeItem(SESSION_KEYS.VIEW_AS_MODE);
  sessionStorage.removeItem(SESSION_KEYS.VIEWING_USER_ID);
  sessionStorage.removeItem(SESSION_KEYS.VIEWING_USER_TYPE);
  sessionStorage.removeItem(SESSION_KEYS.VIEWING_TENANT_ID);
  sessionStorage.removeItem(SESSION_KEYS.VIEWING_USER_NAME);
  sessionStorage.removeItem(SESSION_KEYS.VIEWING_USER_EMAIL);
  sessionStorage.removeItem(SESSION_KEYS.VIEW_AS_EXPIRES_AT);
};

/**
 * ViewAs Provider Component
 */
export const ViewAsProvider: React.FC<ViewAsProviderProps> = ({ children }) => {
  const [isViewAsMode, setIsViewAsMode] = useState(false);
  const [viewingUserId, setViewingUserId] = useState<string | null>(null);
  const [viewingUserType, setViewingUserType] = useState<UserType | null>(null);
  const [viewingTenantId, setViewingTenantId] = useState<string | null>(null);
  const [viewingUserName, setViewingUserName] = useState<string | null>(null);
  const [viewingUserEmail, setViewingUserEmail] = useState<string | null>(null);
  const { showWarning, showError } = useToast();

  /**
   * Start viewing as another user
   * FIXED: Uses proper input validation instead of DOMPurify
   */
  const startViewAs = useCallback((
    userId: string,
    userType: UserType,
    tenantId: string,
    userName: string,
    userEmail: string
  ) => {
    try {
      // Validate inputs (NOT sanitize with DOMPurify)
      const validation = validateViewAsInputs(userId, userType, tenantId, userName, userEmail);
      
      if (!validation.valid || !validation.data) {
        console.error('View-as validation failed:', validation.error);
        throw new Error(validation.error || 'Invalid input');
      }

      const { data } = validation;

      setIsViewAsMode(true);
      setViewingUserId(data.userId);
      setViewingUserType(data.userType);
      setViewingTenantId(data.tenantId);
      setViewingUserName(data.userName);
      setViewingUserEmail(data.userEmail);

      // Calculate expiration time
      const expiresAt = Date.now() + VIEW_AS_SESSION_TIMEOUT_MS;

      // Store in sessionStorage for persistence across page reloads
      sessionStorage.setItem(SESSION_KEYS.VIEW_AS_MODE, 'true');
      sessionStorage.setItem(SESSION_KEYS.VIEWING_USER_ID, data.userId);
      sessionStorage.setItem(SESSION_KEYS.VIEWING_USER_TYPE, data.userType);
      sessionStorage.setItem(SESSION_KEYS.VIEWING_TENANT_ID, data.tenantId);
      sessionStorage.setItem(SESSION_KEYS.VIEWING_USER_NAME, data.userName);
      sessionStorage.setItem(SESSION_KEYS.VIEWING_USER_EMAIL, data.userEmail);
      sessionStorage.setItem(SESSION_KEYS.VIEW_AS_EXPIRES_AT, expiresAt.toString());
    } catch (error) {
      console.error('Failed to start view-as mode:', error);
      throw error;
    }
  }, []); // Empty deps OK: React setState functions are stable

  /**
   * Stop viewing as another user
   */
  const stopViewAs = useCallback(() => {
    setIsViewAsMode(false);
    setViewingUserId(null);
    setViewingUserType(null);
    setViewingTenantId(null);
    setViewingUserName(null);
    setViewingUserEmail(null);

    // Clear from sessionStorage
    clearViewAsStorage();
  }, []); // Empty deps OK: React setState functions are stable


  /**
   * Restore ViewAs state from sessionStorage on mount
   * FIXED: Validates sessionStorage AND backend before restoration to prevent privilege escalation
   */
  useEffect(() => {
    let isMounted = true;

    const restoreViewAsState = async () => {
      if (!isMounted) return;

      try {
        const storedViewAsMode = sessionStorage.getItem(SESSION_KEYS.VIEW_AS_MODE);
        if (storedViewAsMode !== 'true') return;

        // Check session expiration
        const expiresAt = sessionStorage.getItem(SESSION_KEYS.VIEW_AS_EXPIRES_AT);
        if (expiresAt) {
          const expirationTime = parseInt(expiresAt, 10);
          if (Date.now() > expirationTime) {
            console.warn('View-as session expired - clearing');
            clearViewAsStorage();
            return;
          }
        }

        const userId = sessionStorage.getItem(SESSION_KEYS.VIEWING_USER_ID);
        const userType = sessionStorage.getItem(SESSION_KEYS.VIEWING_USER_TYPE);
        const tenantId = sessionStorage.getItem(SESSION_KEYS.VIEWING_TENANT_ID);
        const userName = sessionStorage.getItem(SESSION_KEYS.VIEWING_USER_NAME);
        const userEmail = sessionStorage.getItem(SESSION_KEYS.VIEWING_USER_EMAIL);

        // Validate stored values before restoration
        if (!isValidStoredState(userId, userType, tenantId, userName, userEmail)) {
          console.warn('Invalid view-as state in sessionStorage - clearing');
          clearViewAsStorage();
          return;
        }

        // CRITICAL: Verify with backend before restoration
        // TODO: Backend needs to implement /api/v1/auth/verify-view-as-session endpoint
        try {
          const response = await fetch('/api/v1/auth/verify-view-as-session', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
            },
            body: JSON.stringify({
              viewingUserId: userId,
              viewingUserType: userType,
              viewingTenantId: tenantId
            })
          });

          if (!response.ok) {
            throw new Error('Backend verification failed');
          }

          const result = await response.json();
          if (!result.success || !result.data?.valid) {
            console.warn('Backend rejected view-as session - clearing');
            clearViewAsStorage();
            return;
          }

          // Backend confirmed - safe to restore
          if (isMounted) {
            setIsViewAsMode(true);
            setViewingUserId(userId!);
            setViewingUserType(userType as UserType);
            setViewingTenantId(tenantId!);
            setViewingUserName(userName!);
            setViewingUserEmail(userEmail!);
          }
        } catch (backendError) {
          console.warn('Backend verification failed, clearing view-as session:', backendError);
          // Graceful fallback: clear session if backend is unavailable
          clearViewAsStorage();
        }
      } catch (error) {
        console.error('Error restoring view-as state:', error);
        // Clear on error
        clearViewAsStorage();
      }
    };

    restoreViewAsState();

    return () => {
      isMounted = false;
    };
  }, []); // Empty deps OK: Only runs on mount

  /**
   * Active session timeout enforcement
   * Checks expiration every minute during active session
   */
  useEffect(() => {
    if (!isViewAsMode) return;

    const checkExpiration = (): void => {
      const expiresAt = sessionStorage.getItem(SESSION_KEYS.VIEW_AS_EXPIRES_AT);
      if (!expiresAt) return;
      
      const expirationTime = parseInt(expiresAt, 10);
      const timeRemaining = expirationTime - Date.now();
      
      // Warn 5 minutes before expiration
      if (timeRemaining > 0 && timeRemaining <= 5 * 60 * 1000) {
        const minutesRemaining = Math.ceil(timeRemaining / 60000);
        showWarning(
          'View-as Session Expiring',
          `Your view-as session expires in ${minutesRemaining} minute(s). Please save your work.`
        );
      }
      
      // Stop when expired
      if (timeRemaining <= 0) {
        console.warn('View-as session expired');
        stopViewAs();
        showError(
          'View-as Session Expired',
          'Your view-as session has expired. Returning to admin view.'
        );
      }
    };

    // Check expiration every minute
    const interval = setInterval(checkExpiration, 60000);
    checkExpiration(); // Check immediately

    return () => {
      clearInterval(interval);
    };
  }, [isViewAsMode, stopViewAs, showWarning, showError]);

  /**
   * Cross-tab synchronization
   * Sync view-as state across browser tabs
   */
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent): void => {
      // If view-as mode was stopped in another tab
      if (e.key === SESSION_KEYS.VIEW_AS_MODE && e.newValue === null) {
        setIsViewAsMode(false);
        setViewingUserId(null);
        setViewingUserType(null);
        setViewingTenantId(null);
        setViewingUserName(null);
        setViewingUserEmail(null);
      }
      
      // If view-as mode was started in another tab, sync the state
      if (e.key === SESSION_KEYS.VIEW_AS_MODE && e.newValue === 'true') {
        const userId = sessionStorage.getItem(SESSION_KEYS.VIEWING_USER_ID);
        const userType = sessionStorage.getItem(SESSION_KEYS.VIEWING_USER_TYPE);
        const tenantId = sessionStorage.getItem(SESSION_KEYS.VIEWING_TENANT_ID);
        const userName = sessionStorage.getItem(SESSION_KEYS.VIEWING_USER_NAME);
        const userEmail = sessionStorage.getItem(SESSION_KEYS.VIEWING_USER_EMAIL);

        // Validate before syncing
        if (isValidStoredState(userId, userType, tenantId, userName, userEmail)) {
          setIsViewAsMode(true);
          setViewingUserId(userId!);
          setViewingUserType(userType as UserType);
          setViewingTenantId(tenantId!);
          setViewingUserName(userName!);
          setViewingUserEmail(userEmail!);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Memoize context value to prevent unnecessary re-renders
  // Move helper functions inline to avoid unnecessary dependencies
  const contextValue: ViewAsContextType = useMemo(() => ({
    isViewAsMode,
    viewingUserId,
    viewingUserType,
    viewingTenantId,
    viewingUserName,
    viewingUserEmail,
    startViewAs,
    stopViewAs,
    exitViewAsMode: stopViewAs, // Alias for stopViewAs
    getEffectiveUserId: (fallbackUserId: string | undefined) => 
      isViewAsMode && viewingUserId ? viewingUserId : fallbackUserId,
    getEffectiveTenantId: (fallbackTenantId: string | undefined) =>
      isViewAsMode && viewingTenantId ? viewingTenantId : fallbackTenantId,
  }), [
    isViewAsMode,
    viewingUserId,
    viewingUserType,
    viewingTenantId,
    viewingUserName,
    viewingUserEmail,
    startViewAs,
    stopViewAs,
  ]);

  return (
    <ViewAsContext.Provider value={contextValue}>
      {children}
    </ViewAsContext.Provider>
  );
};

/**
 * Custom hook to use ViewAs context
 */
export const useViewAs = (): ViewAsContextType => {
  const context = useContext(ViewAsContext);
  
  if (!context) {
    throw new Error('useViewAs must be used within ViewAsProvider');
  }
  
  return context;
};

