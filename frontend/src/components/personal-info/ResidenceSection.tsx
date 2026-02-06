/**
 * Residence Section Component
 * Handles current residence and applying from information
 */

import React from 'react';
import { MapPinIcon } from '@heroicons/react/24/outline';
import { FormSection } from '../forms/FormSection';
import { FormRadioGroup } from '../forms/FormRadioGroup';
import { PersonalInfo } from '../../hooks/usePersonalInfo';

// Countries list for dropdowns
import { getCountryOptionsWithCanadaFirst } from '../../utils/countries';

// Status options for residence
const STATUS_OPTIONS = [
  { value: '', label: '' },
  { value: 'Citizen', label: 'Citizen' },
  { value: 'Permanent resident', label: 'Permanent resident' },
  { value: 'Visitor', label: 'Visitor' },
  { value: 'Worker', label: 'Worker' },
  { value: 'Student', label: 'Student' },
  { value: 'Other', label: 'Other' },
  { value: 'Protected Person', label: 'Protected Person' },
  { value: 'Refugee Claimant', label: 'Refugee Claimant' },
  { value: 'Foreign National', label: 'Foreign National' }
];

interface ResidenceSectionProps {
  data: Pick<PersonalInfo, 'currentResidence' | 'applyingFrom'>;
  onChange: (field: string, value: any) => void;
  validationErrors: Record<string, string>;
  setError?: (error: string) => void; // Add error callback for user feedback
}

export const ResidenceSection = React.memo<ResidenceSectionProps>(({ 
  data, 
  onChange, 
  validationErrors,
  setError
}) => {
  const countryOptions = getCountryOptionsWithCanadaFirst();

  const handleResidenceChange = (index: number, field: string, value: string) => {
    // Validate array index to prevent out-of-bounds errors
    if (index < 0 || index >= data.currentResidence.length) {
      console.error('Invalid residence index:', index, 'Array length:', data.currentResidence.length);
      // Show user-facing error
      setError?.(`Invalid form state detected. Please refresh the page.`);
      return;
    }
    
    const newResidence = [...data.currentResidence];
    // Extra safety: Check if object exists
    if (!newResidence[index]) {
      console.error('Residence record not found at index:', index);
      setError?.(`Invalid form state detected. Please refresh the page.`);
      return;
    }
    newResidence[index] = { ...newResidence[index], [field]: value };
    onChange('currentResidence', newResidence);
  };

  const handleApplyingFromChange = (field: string, value: any) => {
    onChange(`applyingFrom.${field}`, value);
  };

  return (
    <FormSection 
      title="Current Country or Territory of Residence" 
      icon={MapPinIcon}
      required
    >
      {/* Current Residence Table */}
      <div className="space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300 dark:border-gray-600">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-700">
                <th className="border border-gray-300 dark:border-gray-600 px-3 py-2 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                  Country or Territory *
                </th>
                <th className="border border-gray-300 dark:border-gray-600 px-3 py-2 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                  Status *
                </th>
                <th className="border border-gray-300 dark:border-gray-600 px-3 py-2 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                  Other
                </th>
                <th className="border border-gray-300 dark:border-gray-600 px-3 py-2 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                  From
                </th>
                <th className="border border-gray-300 dark:border-gray-600 px-3 py-2 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                  To
                </th>
              </tr>
            </thead>
            <tbody>
              {data.currentResidence.map((record, index) => (
                <tr key={index}>
                  <td className="border border-gray-300 dark:border-gray-600 px-3 py-2">
                    <select
                      value={record.country}
                      onChange={(e) => handleResidenceChange(index, 'country', e.target.value)}
                      className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                    >
                      <option value="">Select Country</option>
                      {countryOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="border border-gray-300 dark:border-gray-600 px-3 py-2">
                    <select
                      value={record.status}
                      onChange={(e) => handleResidenceChange(index, 'status', e.target.value)}
                      className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                    >
                      {STATUS_OPTIONS.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="border border-gray-300 dark:border-gray-600 px-3 py-2">
                    <input
                      type="text"
                      value={record.other}
                      onChange={(e) => handleResidenceChange(index, 'other', e.target.value)}
                      className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                      placeholder="If Other"
                    />
                  </td>
                  <td className="border border-gray-300 dark:border-gray-600 px-3 py-2">
                    <input
                      type="date"
                      value={record.from}
                      onChange={(e) => handleResidenceChange(index, 'from', e.target.value)}
                      className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                    />
                  </td>
                  <td className="border border-gray-300 dark:border-gray-600 px-3 py-2">
                    <input
                      type="date"
                      value={record.to}
                      onChange={(e) => handleResidenceChange(index, 'to', e.target.value)}
                      className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Applying From Section */}
      <div className="space-y-4">
        <FormRadioGroup
          legend="9. Country or Territory where applying - Same as current country or territory of residence?"
          name="sameAsResidence"
          value={data.applyingFrom.sameAsResidence}
          onChange={(value) => handleApplyingFromChange('sameAsResidence', value)}
          options={[
            { value: true, label: 'Yes' },
            { value: false, label: 'No' }
          ]}
          error={validationErrors['applyingFrom.sameAsResidence']}
        />

        {!data.applyingFrom.sameAsResidence && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-300 dark:border-gray-600">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-700">
                  <th className="border border-gray-300 dark:border-gray-600 px-3 py-2 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                    Country or Territory
                  </th>
                  <th className="border border-gray-300 dark:border-gray-600 px-3 py-2 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                    Status
                  </th>
                  <th className="border border-gray-300 dark:border-gray-600 px-3 py-2 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                    Other
                  </th>
                  <th className="border border-gray-300 dark:border-gray-600 px-3 py-2 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                    From
                  </th>
                  <th className="border border-gray-300 dark:border-gray-600 px-3 py-2 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                    To
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-gray-300 dark:border-gray-600 px-3 py-2">
                    <select
                      value={data.applyingFrom.country}
                      onChange={(e) => handleApplyingFromChange('country', e.target.value)}
                      className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                    >
                      <option value="">Select Country</option>
                      {countryOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="border border-gray-300 dark:border-gray-600 px-3 py-2">
                    <select
                      value={data.applyingFrom.status}
                      onChange={(e) => handleApplyingFromChange('status', e.target.value)}
                      className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                    >
                      {STATUS_OPTIONS.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="border border-gray-300 dark:border-gray-600 px-3 py-2">
                    <input
                      type="text"
                      value={data.applyingFrom.other}
                      onChange={(e) => handleApplyingFromChange('other', e.target.value)}
                      className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                      placeholder="If Other"
                    />
                  </td>
                  <td className="border border-gray-300 dark:border-gray-600 px-3 py-2">
                    <input
                      type="date"
                      value={data.applyingFrom.from}
                      onChange={(e) => handleApplyingFromChange('from', e.target.value)}
                      className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                    />
                  </td>
                  <td className="border border-gray-300 dark:border-gray-600 px-3 py-2">
                    <input
                      type="date"
                      value={data.applyingFrom.to}
                      onChange={(e) => handleApplyingFromChange('to', e.target.value)}
                      className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </FormSection>
  );
});

ResidenceSection.displayName = 'ResidenceSection';
