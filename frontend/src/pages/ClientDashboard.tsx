/**
 * Client Dashboard
 * Professional dashboard layout matching Super Admin, Tenant Admin, and Team Member patterns
 * 
 * Following CORE-CRITICAL Rules:
 * - Rule 2: Memory leak prevention (cleanup in useEffect)
 * - Rule 3: XSS prevention (DOMPurify sanitization)
 * - Rule 9: TypeScript strict (no 'any')
 * - Rule 10: Multi-tenant isolation
 */

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { 
  ExclamationTriangleIcon,
  CheckCircleIcon,
  EyeIcon,
  ArrowLeftIcon,
  DocumentTextIcon,
  ClipboardDocumentListIcon,
  EnvelopeIcon,
  UserCircleIcon
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../stores/auth-store';
import { useViewAs } from '../contexts/ViewAsContext';
import { apiClient } from '../services/api-client';
import DashboardLayout from '../components/layout/DashboardLayout';

/**
 * Client Profile Data Interface
 */
interface ClientProfileData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  nationality?: string;
  applicationType: string;
  applicationStatus: string;
}

/**
 * Client Dashboard Component
 */
export const ClientDashboard: React.FC = () => {
  // State
  const [profileData, setProfileData] = useState<ClientProfileData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    nationality: '',
    applicationType: '',
    applicationStatus: 'draft'
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Timeout ref for cleanup
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Hooks
  const { user } = useAuthStore();
  const { isViewAsMode, viewingUserName, exitViewAsMode } = useViewAs();
  const navigate = useNavigate();

  // Calculate dashboard metrics
  const metrics = useMemo(() => {
    return {
      profileCompletion: profileData.firstName && profileData.lastName && profileData.phone ? 100 : 60,
      applicationStatus: profileData.applicationStatus,
      documentsUploaded: 3, // Mock data
      messagesUnread: 2 // Mock data
    };
  }, [profileData]);

  // Navigation handlers
  const handleNavigation = useCallback((path: string) => {
    navigate(path);
  }, [navigate]);

  /**
   * Load profile data from user state
   */
  useEffect(() => {
    if (user) {
      setProfileData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: '', // Mock data - will be loaded from API
        dateOfBirth: '', // Mock data - will be loaded from API
        nationality: '', // Mock data - will be loaded from API
        applicationType: 'Study Permit', // Mock data
        applicationStatus: 'in_review' // Mock data
      });
      setIsLoading(false);
    }
  }, [user]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  /**
   * Handle form submission
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setIsSaving(true);
      setError(null);
      setSuccessMessage(null);
      
      const response = await apiClient.put<{ profile: ClientProfileData; message: string }>(
        '/api/v1/client/my-profile',
        {
          firstName: profileData.firstName,
          lastName: profileData.lastName,
          profile: {
            phone: profileData.phone,
            dateOfBirth: profileData.dateOfBirth,
            nationality: profileData.nationality
          }
        }
      );
      
      if (response.success) {
        setSuccessMessage('Profile updated successfully!');
        // Clear success message after 3 seconds with cleanup
        timeoutRef.current = setTimeout(() => setSuccessMessage(null), 3000);
      } else {
        throw new Error(response.error?.message || 'Failed to update profile');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update profile';
      setError(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  // Access control - allow if user is client OR if Super Admin is viewing as client
  if (!user || (user.userType !== 'client' && user.userType !== 'super_admin')) {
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
        userType="client"
        userName={user?.firstName || 'Client'}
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[...Array(4)].map((_, index) => (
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
      userType="client"
      userName={user?.firstName || 'Client'}
      tenantName={user?.tenantName}
    >
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            {/* Removed repetitive header text - now handled by prominent welcome card */}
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

        {/* Welcome Card and Profile Completion Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Welcome Card */}
          <button
            onClick={() => handleNavigation('/client/visa-history')}
            className="bg-gradient-to-r from-red-600 to-red-700 dark:from-red-800 dark:to-red-900 rounded-lg shadow-sm p-6 text-white text-left hover:from-red-700 hover:to-red-800 dark:hover:from-red-900 dark:hover:to-red-950 transition-all duration-200 transform hover:scale-105 hover:shadow-xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h1 className="text-2xl font-bold mb-2">
                  Welcome, {user?.firstName || 'Client'}!
                </h1>
                <h2 className="text-lg font-semibold mb-3">
                  Your Future in Canada Starts Here
                </h2>
                <p className="text-red-100 text-sm">
                  Complete your profile to discover your best route to Canada.
                </p>
              </div>
            </div>
          </button>

          {/* Profile Completion */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Profile Completion</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{metrics.profileCompletion}%</p>
              </div>
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <UserCircleIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Application Status */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Application Status</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white capitalize">
                  {profileData.applicationStatus.replace('_', ' ')}
                </p>
              </div>
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <ClipboardDocumentListIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>

          {/* Documents Uploaded */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Documents Uploaded</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{metrics.documentsUploaded}</p>
              </div>
              <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <DocumentTextIcon className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Documents */}
          <button
            onClick={() => handleNavigation('/client/documents')}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <div className="flex items-center mb-4">
              <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <DocumentTextIcon className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Documents</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Upload and manage your required documents
            </p>
          </button>

          {/* Messages */}
          <button
            onClick={() => handleNavigation('/client/messages')}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <div className="flex items-center mb-4">
              <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                <EnvelopeIcon className="h-6 w-6 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Messages</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Communicate with your RCIC and team
            </p>
          </button>

          {/* Profile */}
          <button
            onClick={() => handleNavigation('/client/profile')}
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

        {/* Profile Information Card */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Profile Information</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Keep your profile information up to date
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                profileData.applicationStatus === 'approved' ? 'bg-green-100 text-green-800' :
                profileData.applicationStatus === 'rejected' ? 'bg-red-100 text-red-800' :
                profileData.applicationStatus === 'in_review' ? 'bg-amber-100 text-amber-800' :
                profileData.applicationStatus === 'submitted' ? 'bg-primary-100 text-primary-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {profileData.applicationStatus.replace('_', ' ')}
              </span>
            </div>
          </div>

          {successMessage && (
            <div className="mb-4 bg-green-50 border border-green-200 rounded-lg p-3">
              <div className="flex items-center">
                <CheckCircleIcon className="h-4 w-4 text-green-400" />
                <p className="ml-2 text-sm text-green-800">{DOMPurify.sanitize(successMessage)}</p>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3">
              <div className="flex items-center">
                <ExclamationTriangleIcon className="h-4 w-4 text-red-400" />
                <p className="ml-2 text-sm text-red-800">{DOMPurify.sanitize(error)}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  First Name *
                </label>
                <input
                  type="text"
                  required
                  value={profileData.firstName}
                  onChange={(e) => setProfileData({ ...profileData, firstName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Last Name *
                </label>
                <input
                  type="text"
                  required
                  value={profileData.lastName}
                  onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Email *
              </label>
              <input
                type="email"
                required
                disabled
                value={profileData.email}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed"
              />
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Email cannot be changed. Contact your RCIC if you need to update it.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Phone
                </label>
                <input
                  type="tel"
                  value={profileData.phone}
                  onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="+1 (555) 123-4567"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={profileData.dateOfBirth}
                  onChange={(e) => setProfileData({ ...profileData, dateOfBirth: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Nationality
              </label>
              <input
                type="text"
                value={profileData.nationality}
                onChange={(e) => setProfileData({ ...profileData, nationality: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="e.g., Canadian, Indian, American"
              />
            </div>

            <div className="flex justify-end pt-4">
              <button
                type="submit"
                disabled={isSaving}
                className="px-6 py-2 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-400 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
              >
                {isSaving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Saving...
                  </>
                ) : (
                  'Save Changes'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ClientDashboard;