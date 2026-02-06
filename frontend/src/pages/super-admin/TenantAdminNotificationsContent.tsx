/**
 * Tenant Admin Notifications Content Component
 * Extracts the main content area of NotificationsPage for Super Admin view
 */

import React from 'react';
import { ContentComponentProps } from '../../utils/dynamic-component-loader';

const TenantAdminNotificationsContent: React.FC<ContentComponentProps> = ({ 
  userId: _userId, 
  tenantId: _tenantId 
}) => {
  return (
    <div className="px-6 py-4">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-900">Notifications</h1>
        <p className="text-sm text-gray-600">Notification settings</p>
      </div>

      {/* Placeholder Content */}
      <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
        <div className="text-gray-400 mb-4">
          <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-5 5v-5zM4.828 7l2.586 2.586a2 2 0 002.828 0L12.828 7H4.828zM4.828 17h8l-2.586-2.586a2 2 0 00-2.828 0L4.828 17z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Notifications Coming Soon</h3>
        <p className="text-gray-600">This section will contain notification settings for tenant admin.</p>
      </div>
    </div>
  );
};

export default TenantAdminNotificationsContent;
