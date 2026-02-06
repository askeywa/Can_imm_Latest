import React, { useState, Component, ReactNode } from 'react';
import DashboardHeader from './DashboardHeader';
import Sidebar from './Sidebar';
import { useAuthStore } from '../../stores/auth-store';
import { ErrorReporter } from '../../services/error-reporter.service';

interface DashboardLayoutProps {
  children: React.ReactNode;
  userType: 'super_admin' | 'tenant_admin' | 'team_member' | 'client';
  userName: string;
  tenantName?: string;
  hiddenItems?: string[]; // Optional: hide specific sidebar items
  tenantLogo?: string;
}

interface DashboardErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/**
 * Dashboard Error Boundary
 * Catches errors in dashboard content and provides fallback UI
 */
class DashboardErrorBoundary extends Component<
  { children: ReactNode },
  DashboardErrorBoundaryState
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): DashboardErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('Dashboard error:', error, errorInfo);
    ErrorReporter.reportComponentError(error, 'DashboardLayout', { errorInfo });
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-neutral-50">
          <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                <svg
                  className="h-6 w-6 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              
              <h2 className="text-xl font-semibold text-red-600 mb-4">
                Something went wrong
              </h2>
              
              <p className="text-gray-600 mb-6">
                The page encountered an error. Please try refreshing the page or contact support if the problem persists.
              </p>
              
              <div className="flex gap-4 justify-center">
                <button
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  Refresh Page
                </button>
                
                <button
                  onClick={() => this.setState({ hasError: false, error: null })}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Try Again
                </button>
              </div>
              
              {import.meta.env.DEV && this.state.error && (
                <div className="mt-6 p-4 bg-red-50 rounded text-left">
                  <p className="text-sm text-red-800 font-mono break-all">
                    {this.state.error.message}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  userType,
  tenantName,
  hiddenItems = [],
  tenantLogo,
}) => {
  const { user } = useAuthStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Sidebar */}
      <Sidebar
        userType={userType}
        permissions={user?.permissions || []}
        tenantLogo={tenantLogo}
        tenantName={tenantName}
        isOpen={isMobileMenuOpen}
        onClose={closeMobileMenu}
        hiddenItems={hiddenItems}
      />

      {/* Main content area */}
      <div className="lg:pl-64">
        {/* Header */}
        <DashboardHeader
          onMenuToggle={toggleMobileMenu}
          tenantLogo={tenantLogo}
          tenantName={tenantName}
        />

        {/* Page content */}
        <main className="min-h-[calc(100vh-4rem)]">
          <DashboardErrorBoundary>
            {children}
          </DashboardErrorBoundary>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;

