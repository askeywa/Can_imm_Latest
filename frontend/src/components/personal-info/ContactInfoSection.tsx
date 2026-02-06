/**
 * Contact Information Section Component
 * Handles telephone, fax, and email contact details
 */

import React from 'react';
import { PhoneIcon } from '@heroicons/react/24/outline';
import { FormSection } from '../forms/FormSection';
import { PersonalInfo } from '../../hooks/usePersonalInfo';

// Type options for telephone numbers
const TYPE_OPTIONS = [
  { value: 'Residence', label: 'Residence' },
  { value: 'Cellular', label: 'Cellular' },
  { value: 'Business', label: 'Business' }
];

interface ContactInfoSectionProps {
  data: Pick<PersonalInfo, 'contactInfo'>;
  onChange: (field: string, value: any) => void;
  validationErrors: Record<string, string>;
}

export const ContactInfoSection = React.memo<ContactInfoSectionProps>(({ 
  data, 
  onChange, 
  validationErrors 
}) => {
  const handleContactChange = (field: string, value: any) => {
    onChange(`contactInfo.${field}`, value);
  };

  const validatePhoneNumber = (value: string): string | null => {
    // Remove all non-numeric characters for validation
    const digits = value.replace(/\D/g, '');
    
    // Check length (7-15 digits for international)
    if (digits.length > 0 && (digits.length < 7 || digits.length > 15)) {
      return 'Phone number must be 7-15 digits';
    }
    
    return null;
  };

  const handleTelephoneChange = (type: 'telephone' | 'alternateTelephone' | 'fax', field: string, value: any) => {
    if (field === 'number') {
      // Format as user types (allow +, -, (, ), spaces)
      const formatted = value.replace(/[^\d+\-() ]/g, '');
      
      // Validate
      const error = validatePhoneNumber(formatted);
      if (error) {
        // Store error for display
        onChange(`contactInfo.${type}.error`, error);
      } else {
        onChange(`contactInfo.${type}.error`, null);
      }
      
      onChange(`contactInfo.${type}.${field}`, formatted);
    } else {
      onChange(`contactInfo.${type}.${field}`, value);
    }
  };

  return (
    <FormSection 
      title="Contact Details" 
      icon={PhoneIcon}
      required
    >
      <div className="space-y-4">
        {/* Contact Information Grid - 2x2 layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Telephone */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              3. Telephone no.
            </label>
            <div className="flex gap-2">
              <select
                value={data.contactInfo.telephone.type}
                onChange={(e) => handleTelephoneChange('telephone', 'type', e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              >
                {TYPE_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <input
                type="tel"
                value={data.contactInfo.telephone.number}
                onChange={(e) => handleTelephoneChange('telephone', 'number', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="Phone number"
              />
            </div>
            {(validationErrors['contactInfo.telephone.number'] || validationErrors['contactInfo.telephone.error']) && (
              <p className="text-xs text-red-500">
                {validationErrors['contactInfo.telephone.error'] || validationErrors['contactInfo.telephone.number']}
              </p>
            )}
          </div>

          {/* Alternate Telephone */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              4. Alternate Telephone no.
            </label>
            <div className="flex gap-2">
              <select
                value={data.contactInfo.alternateTelephone.type}
                onChange={(e) => handleTelephoneChange('alternateTelephone', 'type', e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              >
                {TYPE_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <input
                type="tel"
                value={data.contactInfo.alternateTelephone.number}
                onChange={(e) => handleTelephoneChange('alternateTelephone', 'number', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="Alternate phone number"
              />
            </div>
            {(validationErrors['contactInfo.alternateTelephone.number'] || validationErrors['contactInfo.alternateTelephone.error']) && (
              <p className="text-xs text-red-500">
                {validationErrors['contactInfo.alternateTelephone.error'] || validationErrors['contactInfo.alternateTelephone.number']}
              </p>
            )}
          </div>

          {/* Fax */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              5. Fax no.
            </label>
            <div className="flex gap-2">
              <select
                value={data.contactInfo.fax.type}
                onChange={(e) => handleTelephoneChange('fax', 'type', e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              >
                {TYPE_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <input
                type="tel"
                value={data.contactInfo.fax.number}
                onChange={(e) => handleTelephoneChange('fax', 'number', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="Fax number"
              />
            </div>
            {(validationErrors['contactInfo.fax.number'] || validationErrors['contactInfo.fax.error']) && (
              <p className="text-xs text-red-500">
                {validationErrors['contactInfo.fax.error'] || validationErrors['contactInfo.fax.number']}
              </p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              6. E-mail address
            </label>
            <input
              type="email"
              value={data.contactInfo.email}
              onChange={(e) => handleContactChange('email', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              placeholder="Email address"
            />
            {validationErrors['contactInfo.email'] && (
              <p className="text-xs text-red-500">{validationErrors['contactInfo.email']}</p>
            )}
          </div>
        </div>
      </div>
    </FormSection>
  );
});

ContactInfoSection.displayName = 'ContactInfoSection';
