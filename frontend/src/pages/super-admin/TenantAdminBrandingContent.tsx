/**
 * Tenant Admin Branding Content Component
 * Extracts the main content area of BrandingSettingsPage for Super Admin view
 */

import React from 'react';
import { ContentComponentProps } from '../../utils/dynamic-component-loader';

const TenantAdminBrandingContent: React.FC<ContentComponentProps> = ({ 
  userId: _userId, 
  tenantId: _tenantId 
}) => {
  return (
    <div className="px-6 py-4">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-900">Branding</h1>
        <p className="text-sm text-gray-600">Customize tenant branding</p>
      </div>

      {/* Placeholder Content */}
      <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
        <div className="text-gray-400 mb-4">
          <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v12a4 4 0 004 4h4a2 2 0 002-2V5z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Branding Coming Soon</h3>
        <p className="text-gray-600">This section will contain branding customization features for tenant admin.</p>
      </div>
    </div>
  );
};

export default TenantAdminBrandingContent;
