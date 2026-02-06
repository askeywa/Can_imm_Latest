/**
 * Work Tab Component
 * Lazy-loaded component for work experience section
 */

import React from 'react';
import WorkExperienceApplications from '../../client/NewWorkContent';

interface WorkTabProps {
  personalInfo: any; // Using any for now to match existing interface
  handleInputChange: (field: string, value: unknown) => void;
  validationErrors: Record<string, string>;
}

export const WorkTab: React.FC<WorkTabProps> = () => {
  return (
    <div className="space-y-8">
      <WorkExperienceApplications />
    </div>
  );
};
