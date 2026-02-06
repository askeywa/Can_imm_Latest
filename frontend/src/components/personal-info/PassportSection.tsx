/**
 * Passport Section Component
 * Handles passport information and national identity documents
 */

import React from 'react';
import { IdentificationIcon } from '@heroicons/react/24/outline';
import { FormSection } from '../forms/FormSection';
import { FormInput } from '../forms/FormInput';
import { FormSelect } from '../forms/FormSelect';
import { FormRadioGroup } from '../forms/FormRadioGroup';
import { PersonalInfo } from '../../hooks/usePersonalInfo';

/**
 * Get passport expiry warning message
 * @param expiryDate - Passport expiry date
 * @returns Warning message or null
 */
const getPassportExpiryWarning = (expiryDate: string): string | null => {
  if (!expiryDate) return null;
  
  const expiry = new Date(expiryDate);
  const now = new Date();
  const sixMonthsFromNow = new Date();
  sixMonthsFromNow.setMonth(now.getMonth() + 6);
  
  if (expiry < now) {
    return 'Passport has expired';
  }
  
  if (expiry < sixMonthsFromNow) {
    const monthsRemaining = Math.ceil((expiry.getTime() - now.getTime()) / (30 * 24 * 60 * 60 * 1000));
    return `Passport expires in ${monthsRemaining} month(s). Many countries require 6 months validity.`;
  }
  
  return null;
};

// Countries list for dropdowns
import { getCountryOptionsWithCanadaFirst } from '../../utils/countries';

interface PassportSectionProps {
  data: Pick<PersonalInfo, 'passport' | 'nationalIdentity' | 'usPrCard'>;
  onChange: (field: string, value: any) => void;
  validationErrors: Record<string, string>;
}

export const PassportSection = React.memo<PassportSectionProps>(({ 
  data, 
  onChange, 
  validationErrors 
}) => {
  const countryOptions = getCountryOptionsWithCanadaFirst();

  const handlePassportChange = (field: string, value: any) => {
    onChange(`passport.${field}`, value);
  };

  const handleNationalIdentityChange = (field: string, value: any) => {
    onChange(`nationalIdentity.${field}`, value);
  };

  const handleUsPrCardChange = (field: string, value: any) => {
    onChange(`usPrCard.${field}`, value);
  };

  return (
    <div className="space-y-6">
      {/* Passport Information */}
      <FormSection 
        title="Passport" 
        icon={IdentificationIcon}
        required
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <FormInput
              label="13a) Passport number"
              value={data.passport.passportNumber}
              onChange={(value) => handlePassportChange('passportNumber', value)}
              error={validationErrors['passport.passportNumber']}
            />
            <FormSelect
              label="13b) Country or territory of issue"
              value={data.passport.countryOfIssue}
              onChange={(value) => handlePassportChange('countryOfIssue', value)}
              options={countryOptions}
              error={validationErrors['passport.countryOfIssue']}
            />
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <FormInput
              label="13c) Issue date"
              value={data.passport.issueDate}
              onChange={(value) => handlePassportChange('issueDate', value)}
              type="date"
              error={validationErrors['passport.issueDate']}
            />
            <FormInput
              label="13d) Expiry date"
              value={data.passport.expiryDate}
              onChange={(value) => handlePassportChange('expiryDate', value)}
              type="date"
              error={validationErrors['passport.expiryDate']}
              warning={getPassportExpiryWarning(data.passport.expiryDate)}
            />
          </div>

          <div className="space-y-4">
            <FormRadioGroup
              legend="13e) Do you have a Taiwan passport?"
              name="taiwanPassport"
              value={data.passport.taiwanPassport}
              onChange={(value) => handlePassportChange('taiwanPassport', value)}
              options={[
                { value: false, label: 'No' },
                { value: true, label: 'Yes' }
              ]}
              error={validationErrors['passport.taiwanPassport']}
            />
            
            <FormRadioGroup
              legend="13f) Do you have an Israeli passport?"
              name="israeliPassport"
              value={data.passport.israeliPassport}
              onChange={(value) => handlePassportChange('israeliPassport', value)}
              options={[
                { value: false, label: 'No' },
                { value: true, label: 'Yes' }
              ]}
              error={validationErrors['passport.israeliPassport']}
            />
          </div>
        </div>
      </FormSection>

      {/* National Identity Document */}
      <FormSection 
        title="National Identity Document" 
        icon={IdentificationIcon}
      >
        <div className="space-y-4">
          <FormRadioGroup
            legend="14a) Do you have a national identity document?"
            name="hasDocument"
            value={data.nationalIdentity.hasDocument}
            onChange={(value) => handleNationalIdentityChange('hasDocument', value)}
            options={[
              { value: false, label: 'No' },
              { value: true, label: 'Yes' }
            ]}
            error={validationErrors['nationalIdentity.hasDocument']}
          />

          {data.nationalIdentity.hasDocument && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <FormInput
                  label="Document number"
                  value={data.nationalIdentity.documentNumber}
                  onChange={(value) => handleNationalIdentityChange('documentNumber', value)}
                  error={validationErrors['nationalIdentity.documentNumber']}
                />
                <FormSelect
                  label="Country or territory of issue"
                  value={data.nationalIdentity.countryOfIssue}
                  onChange={(value) => handleNationalIdentityChange('countryOfIssue', value)}
                  options={countryOptions}
                  error={validationErrors['nationalIdentity.countryOfIssue']}
                />
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <FormInput
                  label="Issue date"
                  value={data.nationalIdentity.issueDate}
                  onChange={(value) => handleNationalIdentityChange('issueDate', value)}
                  type="date"
                  error={validationErrors['nationalIdentity.issueDate']}
                />
                <FormInput
                  label="Expiry date"
                  value={data.nationalIdentity.expiryDate}
                  onChange={(value) => handleNationalIdentityChange('expiryDate', value)}
                  type="date"
                  error={validationErrors['nationalIdentity.expiryDate']}
                />
              </div>
            </div>
          )}
        </div>
      </FormSection>

      {/* US PR Card */}
      <FormSection 
        title="US PR CARD" 
        icon={IdentificationIcon}
      >
        <div className="space-y-4">
          <FormRadioGroup
            legend="Do you have a US PR Card?"
            name="hasCard"
            value={data.usPrCard.hasCard}
            onChange={(value) => handleUsPrCardChange('hasCard', value)}
            options={[
              { value: false, label: 'No' },
              { value: true, label: 'Yes' }
            ]}
            error={validationErrors['usPrCard.hasCard']}
          />

          {data.usPrCard.hasCard && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <FormInput
                label="Card number"
                value={data.usPrCard.cardNumber}
                onChange={(value) => handleUsPrCardChange('cardNumber', value)}
                error={validationErrors['usPrCard.cardNumber']}
              />
              <FormInput
                label="Expiry date"
                value={data.usPrCard.expiryDate}
                onChange={(value) => handleUsPrCardChange('expiryDate', value)}
                type="date"
                error={validationErrors['usPrCard.expiryDate']}
              />
            </div>
          )}
        </div>
      </FormSection>
    </div>
  );
});

PassportSection.displayName = 'PassportSection';
