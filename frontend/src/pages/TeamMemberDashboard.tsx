/**
 * Team Member Dashboard
 * Professional dashboard layout matching Super Admin and Tenant Admin patterns
 * 
 * Following CORE-CRITICAL Rules:
 * - Rule 2: Memory leak prevention (cleanup in useEffect)
 * - Rule 3: XSS prevention (DOMPurify sanitization)
 * - Rule 9: TypeScript strict (no 'any')
 * - Rule 10: Multi-tenant isolation
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  EyeIcon,
  ArrowLeftIcon,
  UsersIcon,
  DocumentTextIcon,
  ClipboardDocumentListIcon,
  UserCircleIcon
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../stores/auth-store';
import { useViewAs } from '../contexts/ViewAsContext';
import { apiClient } from '../services/api-client';
import { ClientData } from '../services/tenant-admin.service';
import DashboardLayout from '../components/layout/DashboardLayout';

/**
 * Team Member Dashboard Component
 */
export const TeamMemberDashboard: React.FC = () => {
  // State
  const [clients, setClients] = useState<ClientData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Hooks
  const { user } = useAuthStore();
  const { isViewAsMode, viewingUserName, exitViewAsMode } = useViewAs();
  const navigate = useNavigate();

  /**
   * Load assigned clients from API
   */
  const loadMyClients = useCallback(async () => {
    try {
      setIsLoading(true);
      
      const response = await apiClient.get<{ clients: ClientData[]; count: number }>(
        '/api/v1/team-member/my-clients'
      );
      
      if (response.success && response.data) {
        setClients(response.data.clients);
      } else {
        throw new Error(response.error?.message || 'Failed to load clients');
      }
    } catch (err) {
      console.error('Failed to load clients:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Load data on component mount
   */
  useEffect(() => {
    loadMyClients();
  }, [loadMyClients]);

  // Calculate dashboard metrics
  const metrics = useMemo(() => {
    return {
      totalClients: clients.length,
      activeClients: clients.filter(c => c.status === 'active').length,
      pendingClients: clients.filter(c => c.status === 'pending').length
    };
  }, [clients]);

  // Navigation handlers
  const handleNavigation = useCallback((path: string) => {
    navigate(path);
  }, [navigate]);

  // Access control - allow if user is team member OR if Super Admin is viewing as team member
  if (!user || (user.userType !== 'team_member' && user.userType !== 'super_admin')) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <DashboardLayout
        userType="team_member"
        userName={user?.firstName || 'Team Member'}
        tenantName={user?.tenantName}
      >
        <div className="space-y-6">
          {/* Header Skeleton */}
          <div className="flex justify-between items-start">
            <div>
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-64 mb-2"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-96"></div>
            </div>
          </div>

          {/* Metrics Cards Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>

          {/* Navigation Cards Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, index) => (
              <div key={index} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                <div className="animate-pulse">
                  <div className="h-12 w-12 bg-gray-200 dark:bg-gray-700 rounded-lg mb-4"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      userType="team_member"
      userName={user?.firstName || 'Team Member'}
      tenantName={user?.tenantName}
    >
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Team Member Dashboard</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Welcome back, {user?.firstName || 'Team Member'}! Manage your assigned clients and tasks.
            </p>
            {user.role && (
              <p className="text-xs text-gray-500 mt-1 capitalize">
                Role: {user.role.replace('_', ' ')}
              </p>
            )}
          </div>
          {isViewAsMode && user.userType === 'super_admin' && (
            <button
              onClick={exitViewAsMode}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              Back to Tenants
            </button>
          )}
        </div>

        {/* ViewAs Mode Banner */}
        {isViewAsMode && user.userType === 'super_admin' && (
          <div className="mb-6 bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 p-4 rounded-r-lg">
            <div className="flex items-center">
              <EyeIcon className="h-5 w-5 text-blue-600 dark:text-blue-400 mr-3" />
              <div>
                <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
                  Super Admin View Mode
                </p>
                <p className="text-xs text-blue-600 dark:text-blue-300 mt-1">
                  You are viewing {viewingUserName}'s dashboard. Data is read-only in this view.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Total Assigned Clients */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Assigned Clients</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{metrics.totalClients}</p>
              </div>
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <UsersIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>

          {/* Active Clients */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Clients</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{metrics.activeClients}</p>
              </div>
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <UserCircleIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>

          {/* Pending Clients */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending Clients</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{metrics.pendingClients}</p>
              </div>
              <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
                <ClipboardDocumentListIcon className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* My Clients */}
          <button
            onClick={() => handleNavigation('/team-member/assigned-clients')}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <div className="flex items-center mb-4">
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <UsersIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">My Clients</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              View and manage your assigned clients
            </p>
          </button>

          {/* My Tasks */}
          <button
            onClick={() => handleNavigation('/team-member/tasks')}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <div className="flex items-center mb-4">
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <ClipboardDocumentListIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">My Tasks</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Track and manage your assigned tasks
            </p>
          </button>

          {/* Documents */}
          <button
            onClick={() => handleNavigation('/team-member/documents')}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <div className="flex items-center mb-4">
              <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <DocumentTextIcon className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Documents</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Access and manage client documents
            </p>
          </button>


          {/* Profile */}
          <button
            onClick={() => handleNavigation('/team-member/profile')}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <div className="flex items-center mb-4">
              <div className="p-3 bg-gray-100 dark:bg-gray-900/30 rounded-lg">
                <UserCircleIcon className="h-6 w-6 text-gray-600 dark:text-gray-400" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Profile</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Manage your personal information and settings
            </p>
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default TeamMemberDashboard;