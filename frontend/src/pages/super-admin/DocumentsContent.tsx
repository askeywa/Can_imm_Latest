/**
 * Documents Content (Main Area Only)
 * Extracted content from DocumentsPage for Super Admin view
 */

import React from 'react';
import { ClipboardDocumentListIcon } from '@heroicons/react/24/outline';
import { ContentComponentProps } from '../../utils/dynamic-component-loader';

const DocumentsContent: React.FC<ContentComponentProps> = ({ userId: _userId, tenantId: _tenantId }) => {
  return (
    <div className="px-6 py-4">
      <h1 className="text-xl font-semibold text-gray-900">Documents</h1>
      <p className="text-sm text-gray-600 mt-2">
        View and upload your immigration documents
      </p>

      <div className="bg-white border border-gray-200 rounded-lg p-4 mt-6">
        <div className="text-center py-12">
          <ClipboardDocumentListIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-base font-semibold text-gray-900 mb-2">Documents</h3>
          <p className="text-sm text-gray-600">
            This page will contain your document management
          </p>
        </div>
      </div>
    </div>
  );
};

export default DocumentsContent;
