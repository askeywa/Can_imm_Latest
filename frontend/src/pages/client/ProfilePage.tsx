import React from 'react';
import { UserCircleIcon, EyeIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuthStore } from '../../stores/auth-store';
import { useViewAs } from '../../contexts/ViewAsContext';

const ProfilePage: React.FC = () => {
  const { user } = useAuthStore();
  const { isViewAsMode, viewingUserName, exitViewAsMode } = useViewAs();

  return (
    <DashboardLayout
      userType="client"
      userName={user?.firstName || 'Client'}
      tenantName={user?.tenantName}
    >
      <div className={`${isViewAsMode ? 'px-6 py-4' : 'max-w-7xl mx-auto px-4 lg:px-6 py-6'}`}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">My Profile</h1>
            <p className="text-sm text-gray-600 mt-2">
              View and update your profile information
            </p>
          </div>
          {isViewAsMode && (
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
        {isViewAsMode && (
          <div className="mt-6 mb-6 bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 p-4 rounded-r-lg">
            <div className="flex items-center">
              <EyeIcon className="h-5 w-5 text-blue-600 dark:text-blue-400 mr-3" />
              <div>
                <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
                  Super Admin View Mode
                </p>
                <p className="text-xs text-blue-600 dark:text-blue-300 mt-1">
                  You are viewing {viewingUserName}'s profile. Data is read-only in this view.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white border border-gray-200 rounded-lg p-4 mt-6">
          <div className="text-center py-12">
            <UserCircleIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-base font-semibold text-gray-900 mb-2">My Profile</h3>
            <p className="text-sm text-gray-600">
              This page will contain your profile settings
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ProfilePage;