/**
 * Dynamic Component Loader Utility
 * Automatically loads content components for Super Admin view
 * 
 * Following CORE-CRITICAL Rules:
 * - Rule 9: TypeScript strict (no 'any')
 * - Rule 2: Memory leak prevention (proper cleanup)
 * - Rule 3: XSS prevention (component validation)
 * - Rule 6: Error boundaries for component isolation
 */

import React from 'react';

/**
 * Error Boundary for Dynamic Components
 */
interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ComponentErrorBoundary extends React.Component<
  { children: React.ReactNode; componentName: string },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode; componentName: string }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    // Only log in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Component error:', error, errorInfo);
    }
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="p-6 text-center text-red-500">
          <div className="text-lg font-medium mb-2">Component Error</div>
          <div className="text-sm mb-4">
            Failed to render {this.props.componentName}
          </div>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * Content Component Props Interface
 */
export interface ContentComponentProps {
  userId: string;
  tenantId: string;
}

/**
 * Allowed content component names (whitelist for security)
 */
const ALLOWED_COMPONENTS = new Set([
  // Client Content Components
  'ClientDashboardContent',
  'DocumentsContent',
  'MessagesContent',
  'ProfileContent',
  
  // Team Member Content Components
  'TeamMemberDashboardContent',
  'AssignedClientsContent',
  'TasksContent',
  'TeamMemberDocumentsContent',
  'TeamMemberProfileContent',
  
  // Tenant Admin Content Components
  'TenantAdminDashboardContent',
  'TenantAdminTeamMembersContent',
  'TenantAdminClientsContent',
  'TenantAdminReportsContent',
  'TenantAdminDocumentsContent',
  'TenantAdminNotificationsContent',
  'TenantAdminBrandingContent',
  'TenantAdminSettingsContent',
]);

/**
 * Dynamic Component Loader Function
 * Loads components on-demand to reduce bundle size
 * SECURITY: Validates component name against whitelist before loading
 */
const loadContentComponent = async (componentName: string): Promise<React.LazyExoticComponent<React.ComponentType<ContentComponentProps>>> => {
  // Strict whitelist validation to prevent unauthorized component access
  if (!ALLOWED_COMPONENTS.has(componentName)) {
    throw new Error(`Unauthorized component access: '${componentName}'`);
  }

  switch (componentName) {
    // Client Content Components
    case 'ClientDashboardContent':
      return React.lazy(() => import('../pages/super-admin/ClientDashboardContent'));
    case 'DocumentsContent':
      return React.lazy(() => import('../pages/super-admin/DocumentsContent'));
    case 'MessagesContent':
      return React.lazy(() => import('../pages/super-admin/MessagesContent'));
    case 'ProfileContent':
      return React.lazy(() => import('../pages/super-admin/ProfileContent'));
    
    // Team Member Content Components
    case 'TeamMemberDashboardContent':
      return React.lazy(() => import('../pages/super-admin/TeamMemberDashboardContent'));
    case 'AssignedClientsContent':
      return React.lazy(() => import('../pages/super-admin/AssignedClientsContent'));
    case 'TasksContent':
      return React.lazy(() => import('../pages/super-admin/TasksContent'));
    case 'TeamMemberDocumentsContent':
      return React.lazy(() => import('../pages/super-admin/TeamMemberDocumentsContent'));
    case 'TeamMemberProfileContent':
      return React.lazy(() => import('../pages/super-admin/TeamMemberProfileContent'));
    
    // Tenant Admin Content Components
    case 'TenantAdminDashboardContent':
      return React.lazy(() => import('../pages/super-admin/TenantAdminDashboardContent'));
    case 'TenantAdminTeamMembersContent':
      return React.lazy(() => import('../pages/super-admin/TenantAdminTeamMembersContent'));
    case 'TenantAdminClientsContent':
      return React.lazy(() => import('../pages/super-admin/TenantAdminClientsContent'));
    case 'TenantAdminReportsContent':
      return React.lazy(() => import('../pages/super-admin/TenantAdminReportsContent'));
    case 'TenantAdminDocumentsContent':
      return React.lazy(() => import('../pages/super-admin/TenantAdminDocumentsContent'));
    case 'TenantAdminNotificationsContent':
      return React.lazy(() => import('../pages/super-admin/TenantAdminNotificationsContent'));
    case 'TenantAdminBrandingContent':
      return React.lazy(() => import('../pages/super-admin/TenantAdminBrandingContent'));
    case 'TenantAdminSettingsContent':
      return React.lazy(() => import('../pages/super-admin/TenantAdminSettingsContent'));
    
    default:
      throw new Error(`Content component '${componentName}' not found`);
  }
};

/**
 * Interface for component loader props
 */
export interface ComponentLoaderProps {
  componentName: string;
  userId: string;
  tenantId: string;
  fallback?: React.ReactNode;
}

/**
 * Dynamic Component Loader
 * Automatically loads and renders the appropriate content component
 */
export const DynamicComponentLoader: React.FC<ComponentLoaderProps> = ({
  componentName,
  userId,
  tenantId,
  fallback = <div className="p-6 text-center text-gray-500">Loading content...</div>
}) => {
  const [Component, setComponent] = React.useState<React.LazyExoticComponent<React.ComponentType<ContentComponentProps>> | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    let cancelled = false;

    // Validate component name to prevent XSS
    if (!componentName || typeof componentName !== 'string') {
      if (!cancelled) {
        setError('Invalid component name');
        setIsLoading(false);
      }
      return;
    }

    setIsLoading(true);

    // Load component dynamically
    loadContentComponent(componentName)
      .then((component) => {
        if (!cancelled) {
          setComponent(component);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : `Failed to load component '${componentName}'`);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    // Cleanup to prevent memory leaks
    return () => {
      cancelled = true;
    };
  }, [componentName]);

  // Error state for component loading
  if (error) {
    return (
      <div className="p-6 text-center text-red-500">
        <div className="text-lg font-medium mb-2">Component Error</div>
        <div className="text-sm">{error}</div>
      </div>
    );
  }

  // Loading state
  if (isLoading || !Component) {
    return <>{fallback}</>;
  }

  // Render the component wrapped in error boundary
  return (
    <ComponentErrorBoundary componentName={componentName}>
      <React.Suspense fallback={fallback}>
        <Component userId={userId} tenantId={tenantId} />
      </React.Suspense>
    </ComponentErrorBoundary>
  );
};

/**
 * Available content component names
 * Used for validation and debugging
 */
const AVAILABLE_COMPONENTS = [
  // Client Content Components
  'ClientDashboardContent',
  'DocumentsContent',
  'MessagesContent',
  'ProfileContent',
  
  // Team Member Content Components
  'TeamMemberDashboardContent',
  'AssignedClientsContent',
  'TasksContent',
  'TeamMemberDocumentsContent',
  'TeamMemberProfileContent',
  
  // Tenant Admin Content Components
  'TenantAdminDashboardContent',
  'TenantAdminTeamMembersContent',
  'TenantAdminClientsContent',
  'TenantAdminReportsContent',
  'TenantAdminDocumentsContent',
  'TenantAdminNotificationsContent',
  'TenantAdminBrandingContent',
  'TenantAdminSettingsContent',
];

/**
 * Get available content component names
 * Useful for validation and debugging
 */
export const getAvailableContentComponents = (): string[] => {
  return [...AVAILABLE_COMPONENTS];
};

/**
 * Check if a content component exists
 */
export const hasContentComponent = (componentName: string): boolean => {
  return AVAILABLE_COMPONENTS.includes(componentName);
};
