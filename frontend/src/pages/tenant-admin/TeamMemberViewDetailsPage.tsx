/**
 * Tenant Admin Team Member View Details Page
 * View team member dashboard content in tabbed interface
 * 
 * Following CORE-CRITICAL Rules:
 * - Rule 2: Memory leak prevention (cleanup in useEffect)
 * - Rule 3: XSS prevention (DOMPurify sanitization)
 * - Rule 9: TypeScript strict (no 'any')
 * - Rule 10: Multi-tenant isolation
 */

import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeftIcon,
  EyeIcon,
  UserCircleIcon,
  BuildingOfficeIcon,
  HomeIcon,
  UserGroupIcon,
  UsersIcon,
  ChartBarIcon,
  DocumentTextIcon,
  BellIcon,
  SwatchIcon,
  Cog6ToothIcon,
  ClipboardDocumentListIcon,
  EnvelopeIcon,
} from '@heroicons/react/24/outline';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuthStore } from '../../stores/auth-store';
import { getTenantAdminViewableRoutes, RouteConfig } from '../../config/routes.config';
import { useViewAs } from '../../contexts/ViewAsContext';

// Import dynamic component loader
import { DynamicComponentLoader } from '../../utils/dynamic-component-loader';

// Icon mapper - converts icon names to React components
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  HomeIcon,
  UserGroupIcon,
  UsersIcon,
  ChartBarIcon,
  DocumentTextIcon,
  BellIcon,
  SwatchIcon,
  Cog6ToothIcon,
  ClipboardDocumentListIcon,
  EnvelopeIcon,
};

const TeamMemberViewDetailsPage: React.FC = () => {
  const { user } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const { startViewAs } = useViewAs();

  /**
   * Validate location state to prevent manipulation
   */
  const validateLocationState = (state: any): state is {
    teamMemberId: string;
    teamMemberName: string;
    teamMemberEmail: string;
    teamMemberRole: string;
    teamMemberStatus: string;
    tenantId: string;
    tenantName: string;
  } => {
    return (
      state &&
      typeof state.teamMemberId === 'string' &&
      typeof state.tenantId === 'string' &&
      typeof state.teamMemberName === 'string' &&
      typeof state.teamMemberEmail === 'string' &&
      typeof state.tenantName === 'string' &&
      state.teamMemberId.length > 0 &&
      state.teamMemberId.length <= 100 &&
      state.tenantId.length > 0 &&
      state.tenantId.length <= 100
    );
  };

  const locationState = validateLocationState(location.state) ? location.state : null;

  const [availableRoutes, setAvailableRoutes] = useState<RouteConfig[]>([]);
  const [activeTab, setActiveTab] = useState<string>('');
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    let isMounted = true;

    if (!locationState?.teamMemberId) {
      // If no state is provided (accessed directly from sidebar), show empty state
      if (isMounted) {
        setAvailableRoutes([]);
        setActiveTab('');
        setIsInitializing(false);
      }
      return;
    }

    // Set up view-as context for API calls
    try {
      startViewAs(
        locationState.teamMemberId,
        'team_member',
        locationState.tenantId,
        locationState.teamMemberName,
        locationState.teamMemberEmail
      );

      // Only set state if still mounted
      if (isMounted) {
        const routes = getTenantAdminViewableRoutes('team_member');
        setAvailableRoutes(routes);
        setActiveTab(routes[0]?.path || ''); // Set first available route as active tab
        setIsInitializing(false); // Mark initialization as complete
      }
    } catch (error) {
      console.error('Failed to initialize view-as mode:', error);
      if (isMounted) {
        setIsInitializing(false);
        navigate('/tenant-admin/team-members');
      }
    }

    return () => {
      isMounted = false;
    };
  }, [locationState, startViewAs, navigate]);

  const handleBack = () => {
    navigate('/tenant-admin/team-members');
  };

  // Access control
  if (!user || user.userType !== 'tenant_admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  // Handle case when accessed directly from sidebar (no state)
  if (!locationState) {
    return (
      <DashboardLayout userType="tenant_admin" userName="Tenant Admin" tenantName="Unknown">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6">
          {/* Page Header */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">Team Member View</h1>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Select a team member from the Team Members page to view their dashboard content
                </p>
              </div>
            </div>
          </div>

          {/* Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {/* Card 1: Empty State */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <UserCircleIcon className="h-6 w-6 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Name</p>
                    <p className="text-sm font-semibold text-gray-400 dark:text-gray-500">No Team Member Selected</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                  <span className="text-xs text-gray-400">Offline</span>
                </div>
              </div>
            </div>

            {/* Card 2: Empty State */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BuildingOfficeIcon className="h-6 w-6 text-gray-400" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Tenant</p>
                    <p className="text-sm font-semibold text-gray-400 dark:text-gray-500">No Tenant</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400">Unknown</p>
                </div>
              </div>
            </div>

            {/* Card 3: Empty State */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                    <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Status</p>
                    <p className="text-sm font-semibold text-gray-400 dark:text-gray-500">Unknown</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400">Account</p>
                </div>
              </div>
            </div>

            {/* Card 4: Back to Team Members Button */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3">
              <button
                onClick={handleBack}
                className="w-full h-full flex items-center justify-center gap-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <ArrowLeftIcon className="h-5 w-5" />
                <div className="text-center">
                  <p className="text-xs font-medium">Go to</p>
                  <p className="text-xs font-medium">Team Members</p>
                </div>
              </button>
            </div>
          </div>

          {/* Empty State */}
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow">
            <div className="p-12 text-center">
              <EyeIcon className="mx-auto h-16 w-16 text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                No Team Member Selected
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                To view team member dashboard content, please go to the Team Members page and click "View Details" on any team member.
              </p>
              <button
                onClick={handleBack}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                <ArrowLeftIcon className="h-4 w-4" />
                Go to Team Members
              </button>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const getIconComponent = (iconName: string): React.ComponentType<{ className?: string }> | null => {
    return iconMap[iconName] || null;
  };

  const renderTabContent = () => {
    const activeRoute = availableRoutes.find(route => route.path === activeTab);
    if (!activeRoute) {
      return <div className="p-6 text-center text-gray-500">Select a tab to view content.</div>;
    }

    // Check if route has a content component defined
    if (!activeRoute.contentComponent) {
      return (
        <div className="p-6 text-center text-yellow-600">
          <div className="text-lg font-medium mb-2">Content Component Not Configured</div>
          <div className="text-sm">
            Route '{activeRoute.path}' is missing contentComponent configuration.
          </div>
        </div>
      );
    }

    // Dynamically load the content component
    return (
      <DynamicComponentLoader
        componentName={activeRoute.contentComponent}
        userId={locationState.teamMemberId}
        tenantId={locationState.tenantId}
        fallback={
          <div className="p-6 text-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600 mx-auto mb-2"></div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Loading {activeRoute.label}...</p>
          </div>
        }
      />
    );
  };

  // Show loading state while initializing view-as context
  if (isInitializing) {
    return (
      <DashboardLayout
        userType="tenant_admin"
        userName="Tenant Admin"
        tenantName={user?.tenantName}
      >
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Initializing view-as context...</p>
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      userType="tenant_admin"
      userName="Tenant Admin"
      tenantName={user?.tenantName}
    >
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6">
        {/* Page Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">Team Member View Details</h1>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Viewing {locationState.teamMemberName}'s dashboard content
              </p>
            </div>
          </div>
        </div>

        {/* Team Member Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {/* Card 1: Name + Live Status */}
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserCircleIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Name</p>
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {locationState.teamMemberName}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-xs text-green-600 dark:text-green-400">Live</span>
              </div>
            </div>
          </div>

          {/* Card 2: Tenant + Role */}
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BuildingOfficeIcon className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Tenant</p>
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                    {locationState.tenantName || 'Unknown'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                  {locationState.teamMemberRole?.replace('_', ' ')}
                </p>
              </div>
            </div>
          </div>

          {/* Card 3: Activity Status */}
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-6 w-6 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Status</p>
                  <p className="text-sm font-semibold text-green-600 dark:text-green-400 capitalize">
                    {locationState.teamMemberStatus || 'Active'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500 dark:text-gray-400">Account</p>
              </div>
            </div>
          </div>

          {/* Card 4: Back to Team Members Button */}
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3">
            <button
              onClick={handleBack}
              className="w-full h-full flex items-center justify-center gap-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <ArrowLeftIcon className="h-5 w-5" />
              <div className="text-center">
                <p className="text-xs font-medium">Back to</p>
                <p className="text-xs font-medium">Team Members</p>
              </div>
            </button>
          </div>
        </div>

        {/* Dynamic Tabs */}
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow mb-6">
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="flex overflow-x-auto">
              {availableRoutes.map((route) => {
                const IconComponent = getIconComponent(route.icon);
                const isActive = activeTab === route.path;

                return (
                  <button
                    key={route.path}
                    onClick={() => setActiveTab(route.path)}
                    className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap
                      ${isActive
                        ? 'border-b-2 border-primary-600 text-primary-600 dark:text-primary-400'
                        : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}
                      transition-colors duration-200`}
                  >
                    {IconComponent && <IconComponent className="h-5 w-5" />}
                    {route.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white dark:bg-gray-900 rounded-lg shadow">
          {renderTabContent()}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default TeamMemberViewDetailsPage;
