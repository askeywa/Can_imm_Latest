/**
 * Marital Status Section Component
 * Handles current and previous marital status information
 */

import React from 'react';
import { HeartIcon } from '@heroicons/react/24/outline';
import { FormSection } from '../forms/FormSection';
import { FormInput } from '../forms/FormInput';
import { FormSelect } from '../forms/FormSelect';
import { FormRadioGroup } from '../forms/FormRadioGroup';
import { PersonalInfo } from '../../hooks/usePersonalInfo';

// Marital status options
const MARITAL_STATUS_OPTIONS = [
  { value: '', label: '' },
  { value: 'Annulled Marriage', label: 'Annulled Marriage' },
  { value: 'Common-Law', label: 'Common-Law' },
  { value: 'Divorced', label: 'Divorced' },
  { value: 'Legally Separated', label: 'Legally Separated' },
  { value: 'Married', label: 'Married' },
  { value: 'Single', label: 'Single' },
  { value: 'Unknown', label: 'Unknown' },
  { value: 'Widowed', label: 'Widowed' }
];

// Relationship type options for previous marital status
const RELATIONSHIP_TYPE_OPTIONS = [
  { value: '', label: '' },
  { value: 'Married', label: 'Married' },
  { value: 'Common-Law', label: 'Common-Law' }
];

interface MaritalStatusSectionProps {
  data: Pick<PersonalInfo, 'maritalStatus' | 'previousMaritalStatus'>;
  onChange: (field: string, value: any) => void;
  validationErrors: Record<string, string>;
}

export const MaritalStatusSection = React.memo<MaritalStatusSectionProps>(({ 
  data, 
  onChange, 
  validationErrors 
}) => {
  const handleMaritalStatusChange = (field: string, value: any) => {
    // Clear dependent fields when status changes
    if (field === 'current') {
      const isMarriedOrCommonLaw = value === 'Married' || value === 'Common-Law';
      
      if (!isMarriedOrCommonLaw) {
        // Clear marriage-related fields
        onChange('maritalStatus.dateOfMarriage', '');
        onChange('maritalStatus.spouseName.familyName', '');
        onChange('maritalStatus.spouseName.givenName', '');
      }
    }
    
    onChange(`maritalStatus.${field}`, value);
  };

  const handlePreviousMaritalStatusChange = (field: string, value: any) => {
    onChange(`previousMaritalStatus.${field}`, value);
  };

  const isMarriedOrCommonLaw = data.maritalStatus.current === 'Married' || data.maritalStatus.current === 'Common-Law';

  return (
    <FormSection 
      title="Marital Status" 
      icon={HeartIcon}
      required
    >
      {/* Current Marital Status */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <FormSelect
            label="10a) Current marital status"
            value={data.maritalStatus.current}
            onChange={(value) => handleMaritalStatusChange('current', value)}
            options={MARITAL_STATUS_OPTIONS}
            required
            error={validationErrors['maritalStatus.current']}
          />
          <FormInput
            label="10b) Date of marriage or common-law relationship"
            value={data.maritalStatus.dateOfMarriage}
            onChange={(value) => handleMaritalStatusChange('dateOfMarriage', value)}
            type="date"
            disabled={!isMarriedOrCommonLaw}
            error={validationErrors['maritalStatus.dateOfMarriage']}
          />
        </div>

        {isMarriedOrCommonLaw && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <FormInput
              label="10c) Name of current Spouse/Common-law partner - Family name"
              value={data.maritalStatus.spouseName.familyName}
              onChange={(value) => handleMaritalStatusChange('spouseName.familyName', value)}
              error={validationErrors['maritalStatus.spouseName.familyName']}
            />
            <FormInput
              label="10c) Name of current Spouse/Common-law partner - Given name(s)"
              value={data.maritalStatus.spouseName.givenName}
              onChange={(value) => handleMaritalStatusChange('spouseName.givenName', value)}
              error={validationErrors['maritalStatus.spouseName.givenName']}
            />
          </div>
        )}
      </div>

      {/* Previous Marital Status */}
      <div className="space-y-4">
        <FormRadioGroup
          legend="11a) Have you previously been married or in a common-law relationship?"
          name="hasPrevious"
          value={data.previousMaritalStatus.hasPrevious}
          onChange={(value) => handlePreviousMaritalStatusChange('hasPrevious', value)}
          options={[
            { value: false, label: 'No' },
            { value: true, label: 'Yes' }
          ]}
          error={validationErrors['previousMaritalStatus.hasPrevious']}
        />

        {data.previousMaritalStatus.hasPrevious && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <FormInput
                label="11b) Previous Spouse/Common-law Partner - Family name"
                value={data.previousMaritalStatus.spouseName.familyName}
                onChange={(value) => handlePreviousMaritalStatusChange('spouseName.familyName', value)}
                error={validationErrors['previousMaritalStatus.spouseName.familyName']}
              />
              <FormInput
                label="11b) Previous Spouse/Common-law Partner - Given name(s)"
                value={data.previousMaritalStatus.spouseName.givenName}
                onChange={(value) => handlePreviousMaritalStatusChange('spouseName.givenName', value)}
                error={validationErrors['previousMaritalStatus.spouseName.givenName']}
              />
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <FormInput
                label="11b) Date of birth"
                value={data.previousMaritalStatus.dateOfBirth}
                onChange={(value) => handlePreviousMaritalStatusChange('dateOfBirth', value)}
                type="date"
                error={validationErrors['previousMaritalStatus.dateOfBirth']}
              />
              <FormSelect
                label="11b) Type of relationship"
                value={data.previousMaritalStatus.relationshipType}
                onChange={(value) => handlePreviousMaritalStatusChange('relationshipType', value)}
                options={RELATIONSHIP_TYPE_OPTIONS}
                error={validationErrors['previousMaritalStatus.relationshipType']}
              />
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <FormInput
                label="11b) From"
                value={data.previousMaritalStatus.from}
                onChange={(value) => handlePreviousMaritalStatusChange('from', value)}
                type="date"
                error={validationErrors['previousMaritalStatus.from']}
              />
              <FormInput
                label="11b) To"
                value={data.previousMaritalStatus.to}
                onChange={(value) => handlePreviousMaritalStatusChange('to', value)}
                type="date"
                error={validationErrors['previousMaritalStatus.to']}
              />
            </div>
          </div>
        )}
      </div>
    </FormSection>
  );
});

MaritalStatusSection.displayName = 'MaritalStatusSection';
