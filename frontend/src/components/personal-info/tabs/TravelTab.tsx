/**
 * Travel Tab Component
 * Lazy-loaded component for travel history section
 */

import React from 'react';
import { TravelHistoryApplications } from '../../client/TravelHistoryApplications';

interface TravelTabProps {
  personalInfo: any; // Using any for now to match existing interface
  handleInputChange: (field: string, value: unknown) => void;
  validationErrors: Record<string, string>;
}

export const TravelTab: React.FC<TravelTabProps> = () => {
  return (
    <div className="space-y-8">
      <TravelHistoryApplications />
    </div>
  );
};
