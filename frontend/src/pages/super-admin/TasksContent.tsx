/**
 * Tasks Content (Main Area Only)
 * Extracted content from TasksPage for Super Admin view
 */

import React from 'react';
import { ClipboardDocumentListIcon } from '@heroicons/react/24/outline';
import { ContentComponentProps } from '../../utils/dynamic-component-loader';

const TasksContent: React.FC<ContentComponentProps> = ({ userId: _userId, tenantId: _tenantId }) => {
  return (
    <div className="px-6 py-4">
      <h1 className="text-page-title">My Tasks
      </h1>
<p className="text-body mt-1">View and manage your assigned tasks
</p>

      <div className="card p-6 mt-6">
        <div className="text-center py-12">
          <ClipboardDocumentListIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-section-title mb-2">My Tasks
</h3>
          <p className="text-body">This page will contain your task management
          </p>
        </div>
      </div>
    </div>
  );
};

export default TasksContent;
