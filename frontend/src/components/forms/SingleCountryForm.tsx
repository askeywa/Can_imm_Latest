/**
 * Single Country Form Component
 * Form for visa history when only one country is selected
 */

import React, { useState } from 'react';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { VisaHistoryFormData, Country, VisaApplication } from '../../types/visa-history.types';
import { COUNTRY_INFO } from '../../types/visa-history.types';
import CountryTabs from './CountryTabs';
import ApplicationForm from './ApplicationForm';

interface SingleCountryFormProps {
  initialData?: VisaHistoryFormData;
  onSubmit: (data: VisaHistoryFormData) => void;
  className?: string;
}

export const SingleCountryForm: React.FC<SingleCountryFormProps> = ({
  initialData,
  onSubmit,
  className = ''
}) => {
  const [formData, setFormData] = useState<VisaHistoryFormData>(
    initialData || {
      hasVisaHistory: false,
      countries: [],
      applications: {}
    }
  );
  const [selectedCountry, setSelectedCountry] = useState<Country>('Canada');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingHasHistory, setPendingHasHistory] = useState<boolean | null>(null);
  const [isUserInteracting, setIsUserInteracting] = useState(false);


  const handleHasHistoryChange = (hasHistory: boolean) => {
    setIsUserInteracting(true);
    // Check if user is switching from Yes to No and has existing data
    if (formData.hasVisaHistory && !hasHistory && hasExistingData()) {
      setPendingHasHistory(hasHistory);
      setShowConfirmDialog(true);
    } else {
      updateHasHistory(hasHistory);
    }
  };

  const hasExistingData = () => {
    return formData.countries.length > 0 || Object.keys(formData.applications).length > 0;
  };

  const updateHasHistory = (hasHistory: boolean) => {
    setFormData(prev => ({
      ...prev,
      hasVisaHistory: hasHistory,
      countries: hasHistory ? prev.countries : [],
      applications: hasHistory ? prev.applications : {}
    }));
  };

  const handleConfirmDialog = (confirmed: boolean) => {
    setShowConfirmDialog(false);
    if (confirmed && pendingHasHistory !== null) {
      updateHasHistory(pendingHasHistory);
    }
    setPendingHasHistory(null);
  };

  const handleCountryChange = (country: Country) => {
    setIsUserInteracting(true);
    setSelectedCountry(country);
    
    // Initialize the country in formData if it doesn't exist - but keep applications empty
    setFormData(prev => {
      const newCountries = prev.countries.includes(country) ? prev.countries : [country];
      const existingData = prev.applications[country];
      
      return {
        ...prev,
        countries: newCountries,
        applications: {
          ...prev.applications,
          [country]: existingData || {
            count: 0,
            applications: [] // Start with empty applications array
          }
        }
      };
    });
  };


  const addApplication = (country: Country) => {
    setIsUserInteracting(true);
    setFormData(prev => {
      const countryData = prev.applications[country] || { count: 0, applications: [] };
      const newApplication: VisaApplication = {
        id: Date.now().toString(),
        country,
        uciNumber: '',
        applicationNumber: '',
        visaType: '',
        applicationDate: new Date().toISOString().split('T')[0], // Default to today's date in YYYY-MM-DD format
        status: 'Pending',
        // currentStatus: 'Valid'
      };

      return {
        ...prev,
        applications: {
          ...prev.applications,
          [country]: {
            ...countryData,
            count: countryData.count + 1,
            applications: [...countryData.applications, newApplication]
          }
        }
      };
    });
  };

  const handleApplicationChange = (country: Country, index: number, application: VisaApplication) => {
    setIsUserInteracting(true);
    setFormData(prev => {
      const countryData = prev.applications[country] || { count: 0, applications: [] };
      const newApplications = [...countryData.applications];
      newApplications[index] = application;

      return {
        ...prev,
        applications: {
          ...prev.applications,
          [country]: {
            ...countryData,
            applications: newApplications
          }
        }
      };
    });
  };


  const removeApplication = (country: Country, index: number) => {
    setIsUserInteracting(true);
    setFormData(prev => {
      const countryData = prev.applications[country] || { count: 0, applications: [] };
      const newApplications = countryData.applications.filter((_, i) => i !== index);

      return {
        ...prev,
        applications: {
          ...prev.applications,
          [country]: {
            ...countryData,
            count: Math.max(0, countryData.count - 1),
            applications: newApplications
          }
        }
      };
    });
  };

  const validateForm = (): string[] => {
    const validationErrors: string[] = [];

    if (!formData.hasVisaHistory) {
      return validationErrors; // No validation needed if no visa history
    }

    // Allow countries with no applications (closed state)
    const countryData = formData.applications[selectedCountry];
    if (!countryData || countryData.count === 0) {
      return validationErrors; // No validation needed for empty countries
    }

    countryData.applications.forEach((app, index) => {
      if (!app.uciNumber) {
        validationErrors.push(`${selectedCountry} Application ${index + 1}: UCI number is required`);
      }
      if (!app.applicationNumber) {
        validationErrors.push(`${selectedCountry} Application ${index + 1}: Application number is required`);
      }
      if (!app.visaType) {
        validationErrors.push(`${selectedCountry} Application ${index + 1}: Visa type is required`);
      }
      if (!app.applicationDate) {
        validationErrors.push(`${selectedCountry} Application ${index + 1}: Application date is required`);
      }
      if (!app.status) {
        validationErrors.push(`${selectedCountry} Application ${index + 1}: Status is required`);
      }
      if (app.status !== 'Pending' && !app.decisionDate) {
        validationErrors.push(`${selectedCountry} Application ${index + 1}: Decision date is required`);
      }
      if (app.status === 'Rejected' && !app.rejectionReason) {
        validationErrors.push(`${selectedCountry} Application ${index + 1}: Rejection reason is required`);
      }
      if (app.status === 'Approved' && !app.expiryDate) {
        validationErrors.push(`${selectedCountry} Application ${index + 1}: Expiry date is required`);
      }
      if (app.status === 'Approved') {
        validationErrors.push(`${selectedCountry} Application ${index + 1}: Current status is required`);
      }
    });

    return validationErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Only proceed if this is an actual form submission from user action
    if (!e.target || !(e.target instanceof HTMLFormElement)) {
      console.log('Not a form submission event, ignoring');
      return;
    }
    
    // Only submit if user is actively interacting with the form
    if (!isUserInteracting) {
      console.log('Not a user-initiated submission, ignoring');
      return;
    }
    
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setErrors([]);

    try {
      await onSubmit(formData);
    } catch (error) {
      setErrors([error instanceof Error ? error.message : 'Submission failed']);
    } finally {
      setIsSubmitting(false);
    }
  };


  return (
    <div className={`w-full ${className}`}>
      <form onSubmit={handleSubmit} className="space-y-8">

        {/* Has Visa History */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Have you ever applied for any visa to any country?
          </h3>
          <div className="flex gap-6">
            <label className="flex items-center">
              <input
                type="radio"
                name="hasHistory"
                checked={formData.hasVisaHistory === true}
                onChange={() => handleHasHistoryChange(true)}
                className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm font-medium text-gray-700">Yes</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="hasHistory"
                checked={formData.hasVisaHistory === false}
                onChange={() => handleHasHistoryChange(false)}
                className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm font-medium text-gray-700">No</span>
            </label>
          </div>
        </div>

        {/* Country Tabs - Always show when has visa history */}
        {formData.hasVisaHistory && (
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <CountryTabs
              selectedCountry={selectedCountry}
              onCountryChange={handleCountryChange}
            />
          </div>
        )}

        {/* Applications for selected country */}
        {formData.hasVisaHistory && (() => {
          const countryData = formData.applications[selectedCountry];
          const countryInfo = COUNTRY_INFO[selectedCountry];

          return (
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center space-x-3 mb-6">
                <span className="text-2xl">{countryInfo.flag}</span>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{selectedCountry} Visa History</h3>
                  <p className="text-sm text-gray-600">
                    {countryData?.applications?.length || 0} application(s)
                  </p>
                </div>
              </div>

              {/* Applications */}
              {countryData?.applications.map((application, index) => (
                <ApplicationForm
                  key={application.id}
                  application={application}
                  index={index}
                  country={selectedCountry}
                  onChange={(app) => handleApplicationChange(selectedCountry, index, app)}
                  onRemove={() => removeApplication(selectedCountry, index)}
                  canRemove={countryData.applications.length > 1}
                />
              ))}

              {/* Add Application Button - Always visible */}
              <div className="flex justify-center mt-6">
                <button
                  type="button"
                  onClick={() => addApplication(selectedCountry)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <span>+</span>
                  Add Application
                </button>
              </div>
            </div>
          );
        })()}

        {/* Error Messages */}
        {errors.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center mb-2">
              <ExclamationTriangleIcon className="h-5 w-5 text-red-400 mr-2" />
              <h4 className="text-sm font-medium text-red-800">Please fix the following errors:</h4>
            </div>
            <ul className="text-sm text-red-700 space-y-1">
              {errors.map((error, index) => (
                <li key={index}>• {error}</li>
              ))}
            </ul>
          </div>
        )}


        {/* Submit Button - Only show if user has visa history */}
        {formData.hasVisaHistory && (
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              onClick={() => setIsUserInteracting(true)}
              className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Visa History'}
            </button>
          </div>
        )}
      </form>

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md mx-4 shadow-xl">
            <div className="flex items-center mb-4">
              <ExclamationTriangleIcon className="h-6 w-6 text-yellow-500 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">
                Confirm Data Loss
              </h3>
            </div>
            
            <p className="text-gray-600 mb-6">
              You are about to change your answer to "No". This will permanently delete all your visa history data including:
            </p>
            
            <ul className="list-disc list-inside text-gray-600 mb-6 space-y-1">
              <li>Selected countries</li>
              <li>All visa applications</li>
              <li>Uploaded documents</li>
              <li>All form data</li>
            </ul>
            
            <p className="text-gray-600 mb-6 font-medium">
              Are you sure you want to proceed? This action cannot be undone.
            </p>
            
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => handleConfirmDialog(false)}
                className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleConfirmDialog(true)}
                className="px-4 py-2 bg-red-600 text-white hover:bg-red-700 rounded-lg transition-colors"
              >
                Yes, Delete All Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SingleCountryForm;
