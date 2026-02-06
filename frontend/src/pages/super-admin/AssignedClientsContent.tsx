/**
 * Assigned Clients Content (Main Area Only)
 * Extracted content from AssignedClientsPage for Super Admin view
 */

import React from 'react';
import { UsersIcon } from '@heroicons/react/24/outline';
import { ContentComponentProps } from '../../utils/dynamic-component-loader';

const AssignedClientsContent: React.FC<ContentComponentProps> = ({ userId: _userId, tenantId: _tenantId }) => {
  return (
    <div className="px-6 py-4">
      <h1 className="text-page-title">Assigned Clients
      </h1>
<p className="text-body mt-1">View and manage your assigned clients
</p>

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
  );
};

export default AssignedClientsContent;
