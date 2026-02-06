/**
 * Personal Details Tab Component
 * Lazy-loaded component for personal information section
 */

import React from 'react';
import { PersonalDetailsSection } from '../PersonalDetailsSection';
import { ResidenceSection } from '../ResidenceSection';
import { MaritalStatusSection } from '../MaritalStatusSection';
import { ContactInfoSection } from '../ContactInfoSection';
import { PersonalInfo } from '../../../hooks/usePersonalInfo';

interface PersonalDetailsTabProps {
  personalInfo: PersonalInfo;
  handleInputChange: (field: string, value: unknown) => void;
  validationErrors: Record<string, string>;
  setError?: (error: string) => void;
}

export const PersonalDetailsTab: React.FC<PersonalDetailsTabProps> = ({
  personalInfo,
  handleInputChange,
  validationErrors,
  setError
}) => {
  // Memoize section data to prevent unnecessary re-renders
  const personalDetailsData = React.useMemo(() => ({
    firstName: personalInfo.firstName,
    lastName: personalInfo.lastName,
    hasOtherNames: personalInfo.hasOtherNames,
    otherFirstName: personalInfo.otherFirstName,
    otherLastName: personalInfo.otherLastName,
    sex: personalInfo.sex,
    dateOfBirth: personalInfo.dateOfBirth,
    placeOfBirth: personalInfo.placeOfBirth,
    countryOfBirth: personalInfo.countryOfBirth,
    citizenship: personalInfo.citizenship
  }), [
    personalInfo.firstName,
    personalInfo.lastName,
    personalInfo.hasOtherNames,
    personalInfo.otherFirstName,
    personalInfo.otherLastName,
    personalInfo.sex,
    personalInfo.dateOfBirth,
    personalInfo.placeOfBirth,
    personalInfo.countryOfBirth,
    personalInfo.citizenship
  ]);

  const residenceData = React.useMemo(() => ({
    currentResidence: personalInfo.currentResidence,
    applyingFrom: personalInfo.applyingFrom
  }), [personalInfo.currentResidence, personalInfo.applyingFrom]);

  const maritalStatusData = React.useMemo(() => ({
    maritalStatus: personalInfo.maritalStatus,
    previousMaritalStatus: personalInfo.previousMaritalStatus
  }), [personalInfo.maritalStatus, personalInfo.previousMaritalStatus]);

  const contactData = React.useMemo(() => ({
    contactInfo: personalInfo.contactInfo
  }), [personalInfo.contactInfo]);

  return (
    <div className="space-y-8">
      <PersonalDetailsSection
        data={personalDetailsData}
        onChange={handleInputChange}
        validationErrors={validationErrors}
      />
      
      <ResidenceSection
        data={residenceData}
        onChange={handleInputChange}
        validationErrors={validationErrors}
        setError={setError}
      />
      
      <MaritalStatusSection
        data={maritalStatusData}
        onChange={handleInputChange}
        validationErrors={validationErrors}
      />
      
      <ContactInfoSection
        data={contactData}
        onChange={handleInputChange}
        validationErrors={validationErrors}
      />
    </div>
  );
};
