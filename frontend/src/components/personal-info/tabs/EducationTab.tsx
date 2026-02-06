/**
 * Education Tab Component
 * Lazy-loaded component for education section
 */

import React from 'react';
import EducationApplications from '../../client/EducationContent';

interface EducationTabProps {
  personalInfo: any; // Using any for now to match existing interface
  handleInputChange: (field: string, value: unknown) => void;
  validationErrors: Record<string, string>;
}

export const EducationTab: React.FC<EducationTabProps> = () => {
  return (
    <div className="space-y-8">
      <EducationApplications />
    </div>
  );
};
