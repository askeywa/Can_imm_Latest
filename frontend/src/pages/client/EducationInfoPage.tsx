/**
 * Education Information Page - Standard Layout
 * Follows the same UI pattern as other client pages
 */

import React from 'react';
import EducationApplications from '../../components/client/EducationContent';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuthStore } from '../../stores/auth-store';

const EducationInfoPage: React.FC = () => {
  const { user } = useAuthStore();

  return (
    <DashboardLayout
      userType="client"
      userName={user?.firstName || 'Client'}
      tenantName={user?.tenantName}
    >
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Education Information</h1>
          <p className="text-sm text-gray-600 mt-2">
            Complete your educational background and qualifications.
          </p>
        </div>

        <div className="mt-6">
          <EducationApplications />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EducationInfoPage;
