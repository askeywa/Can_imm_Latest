import React from 'react';
import { UsersIcon, EyeIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuthStore } from '../../stores/auth-store';
import { useViewAs } from '../../contexts/ViewAsContext';

const AssignedClientsPage: React.FC = () => {
  const { user } = useAuthStore();
  const { isViewAsMode, viewingUserName, exitViewAsMode } = useViewAs();

  return (
    <DashboardLayout
      userType="team_member"
      userName={user?.firstName || 'Team Member'}
      tenantName={user?.tenantName}
    >
      <div className={`${isViewAsMode ? 'px-6 py-4' : 'max-w-7xl mx-auto px-4 lg:px-6 py-6'}`}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-page-title">Assigned Clients
            </h1>
<p className="text-body mt-1">View and manage your assigned clients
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
                  You are viewing {viewingUserName}'s assigned clients. Data is read-only in this view.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="card p-6 mt-6">
          <div className="text-center py-12">
            <UsersIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-section-title mb-2">Assigned Clients
</h3>
            <p className="text-body">This page will contain your assigned clients
            </p>
          </div>
        </div>
      </div>
</DashboardLayout>
  );
};

export default AssignedClientsPage;
