/**
 * Language & Passport Tab Component
 * Lazy-loaded component for language tests and passport sections
 */

import React from 'react';
import { LanguageTestSection } from '../LanguageTestSection';
import { PassportSection } from '../PassportSection';
import { PersonalInfo } from '../../../hooks/usePersonalInfo';

interface LanguagePassportTabProps {
  personalInfo: PersonalInfo;
  handleInputChange: (field: string, value: unknown) => void;
  validationErrors: Record<string, string>;
}

export const LanguagePassportTab: React.FC<LanguagePassportTabProps> = ({
  personalInfo,
  handleInputChange,
  validationErrors
}) => {
  // Memoize section data to prevent unnecessary re-renders
  const languageData = React.useMemo(() => ({
    languages: personalInfo.languages
  }), [personalInfo.languages]);

  const passportData = React.useMemo(() => ({
    passport: personalInfo.passport,
    nationalIdentity: personalInfo.nationalIdentity,
    usPrCard: personalInfo.usPrCard
  }), [personalInfo.passport, personalInfo.nationalIdentity, personalInfo.usPrCard]);

  return (
    <div className="space-y-8">
      <LanguageTestSection
        data={languageData}
        onChange={handleInputChange}
        validationErrors={validationErrors}
      />
      
      <PassportSection
        data={passportData}
        onChange={handleInputChange}
        validationErrors={validationErrors}
      />
    </div>
  );
};
