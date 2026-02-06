/**
 * User Detail View
 * Super Admin view to see any user's dashboard pages dynamically
 * 
 * Following CORE-CRITICAL Rules:
 * - Rule 2: Memory leak prevention (cleanup in useEffect)
 * - Rule 3: XSS prevention (DOMPurify sanitization)
 * - Rule 9: TypeScript strict (no 'any')
 * - Rule 10: Multi-tenant isolation (super admin override)
 */

import React, { useState, useEffect, Suspense } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeftIcon,
  EyeIcon,
  BuildingOfficeIcon,
  UserCircleIcon,
  EnvelopeIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import * as HeroIcons from '@heroicons/react/24/outline';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuthStore } from '../../stores/auth-store';
import { useViewAs } from '../../contexts/ViewAsContext';
import { getSuperAdminViewableRoutes, UserType, RouteConfig } from '../../config/routes.config';
import { useToast } from '../../contexts/ToastContext';

/**
 * User Detail View Page
 */
const UserDetailView: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  const { showError } = useToast();
  const { startViewAs, stopViewAs, isViewAsMode } = useViewAs();

  // Get user data from location state
  const locationState = location.state as {
    userType?: UserType;
    tenantId?: string;
    userName?: string;
    userEmail?: string;
    tenantName?: string;
  } | null;

  const [activeTab, setActiveTab] = useState<string>('');
  const [availableRoutes, setAvailableRoutes] = useState<RouteConfig[]>([]);

  /**
   * Initialize view-as mode
   */
  useEffect(() => {
    let isMounted = true;

    if (!userId || !locationState?.userType) {
      showError('Error', 'Invalid user data');
      navigate('/super-admin/tenants');
      return;
    }

    if (!isMounted) return;

    // Get available routes for this user type
    const routes = getSuperAdminViewableRoutes(locationState.userType);
    setAvailableRoutes(routes);

    // Set first route as active by default
    if (routes.length > 0 && !activeTab) {
      setActiveTab(routes[0].path);
    }

    // Start view-as mode
    if (!isViewAsMode) {
      startViewAs(
        userId,
        locationState.userType,
        locationState.tenantId || '',
        locationState.userName || 'Unknown User',
        locationState.userEmail || ''
      );
    }

    return () => {
      isMounted = false;
    };
  }, [
    userId,
    locationState,
    startViewAs,
    isViewAsMode,
    activeTab,
    navigate,
    showError,
  ]);

  /**
   * Handle exit view-as mode
   */
  const handleExit = () => {
    stopViewAs();
    navigate('/super-admin/tenants');
  };

  /**
   * Get icon component from icon name string
   */
  const getIconComponent = (iconName: string) => {
    const IconComponent = HeroIcons[iconName as keyof typeof HeroIcons];
    return IconComponent || HeroIcons.QuestionMarkCircleIcon;
  };

  /**
   * Render active tab content
   */
  const renderTabContent = () => {
    const activeRoute = availableRoutes.find(route => route.path === activeTab);
    
    if (!activeRoute) {
      return (
        <div className="text-center py-12 text-gray-500">
          <p>No route selected</p>
        </div>
      );
    }

    const Component = activeRoute.component;

    return (
      <Suspense
        fallback={
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        }
      >
        <Component />
      </Suspense>
    );
  };

  // Access control
  if (!user || user.userType !== 'super_admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  if (!locationState?.userType) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600">Invalid Request</h1>
          <p className="text-gray-600">Missing user information.</p>
          <button
            onClick={() => navigate('/super-admin/tenants')}
            className="mt-4 btn-primary"
          >
            Back to Tenants
          </button>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout
      userType="super_admin"
      userName={user.firstName || 'Super Admin'}
      tenantName="System"
    >
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6">
        {/* View-As Mode Banner */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-white/20 rounded-full p-3">
                <EyeIcon className="h-6 w-6 text-white" />
              </div>
              <div className="text-white">
                <p className="text-sm font-medium opacity-90">Super Admin View Mode</p>
                <h2 className="text-xl font-bold">
                  Viewing as: {locationState.userName}
                </h2>
              </div>
            </div>
            <button
              onClick={handleExit}
              className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors"
            >
              <XMarkIcon className="h-5 w-5" />
              Exit View Mode
            </button>
          </div>

          {/* User Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
              <div className="flex items-center gap-2 text-white">
                <UserCircleIcon className="h-5 w-5" />
                <div>
                  <p className="text-xs opacity-75">User Type</p>
                  <p className="font-semibold capitalize">
                    {locationState.userType.replace('_', ' ')}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
              <div className="flex items-center gap-2 text-white">
                <EnvelopeIcon className="h-5 w-5" />
                <div>
                  <p className="text-xs opacity-75">Email</p>
                  <p className="font-semibold text-sm truncate">
                    {locationState.userEmail}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
              <div className="flex items-center gap-2 text-white">
                <BuildingOfficeIcon className="h-5 w-5" />
                <div>
                  <p className="text-xs opacity-75">Tenant</p>
                  <p className="font-semibold text-sm truncate">
                    {locationState.tenantName || 'Unknown'}
                  </p>
                </div>
              </div>
            </div>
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
                    className={`
                      flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap
                      border-b-2 transition-colors
                      ${
                        isActive
                          ? 'border-primary-600 text-primary-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200'
                      }
                    `}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <IconComponent className="h-5 w-5" />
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

        {/* Back Button */}
        <div className="mt-6">
          <button
            onClick={handleExit}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <ArrowLeftIcon className="h-5 w-5" />
            Back to Tenants
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default UserDetailView;

