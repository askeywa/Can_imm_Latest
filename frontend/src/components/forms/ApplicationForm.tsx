/**
 * Application Form Component
 * Individual visa application form with validation
 */

import React, { useState, useEffect } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { VisaApplication, Country, ValidationErrors, REJECTION_REASONS } from '../../types/visa-history.types';
import { COUNTRY_INFO } from '../../types/visa-history.types';
import FileUpload from './FileUpload';
import { sanitizeVisaApplicationData } from '../../utils/sanitization.utils';

interface ApplicationFormProps {
  application: VisaApplication;
  index: number;
  country: Country;
  onChange: (application: VisaApplication) => void;
  onRemove: () => void;
  canRemove: boolean;
}

export const ApplicationForm: React.FC<ApplicationFormProps> = ({
  application,
  index,
  country,
  onChange,
  onRemove,
  canRemove
}) => {
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [customRejectionReason, setCustomRejectionReason] = useState('');

  const countryInfo = COUNTRY_INFO[country];

  // Sync internal state with application prop changes
  useEffect(() => {
    if (application.rejectionReason === 'Other' && application.notes) {
      setCustomRejectionReason(application.notes);
    } else {
      setCustomRejectionReason('');
    }
  }, [application]);

  const validateField = (field: keyof VisaApplication, value: any): string | null => {
    switch (field) {
      case 'uciNumber':
        if (!value) return 'UCI number is required';
        break;
      
      case 'applicationNumber':
        if (!value) return 'Application number is required';
        break;
      
      case 'applicationDate':
        if (!value) return 'Application date is required';
        if (new Date(value) > new Date()) {
          return 'Application date cannot be in the future';
        }
        break;
      
      case 'status':
        if (!value) return 'Status is required';
        break;
      
      case 'decisionDate':
        if (application.status !== 'Pending' && !value) {
          return 'Decision date is required for non-pending applications';
        }
        if (value && application.applicationDate && new Date(value) < new Date(application.applicationDate)) {
          return 'Decision date cannot be before application date';
        }
        break;
      
      case 'rejectionReason':
        if (application.status === 'Rejected' && !value) {
          return 'Rejection reason is required for rejected applications';
        }
        break;
      
      case 'expiryDate':
        if (application.status === 'Approved' && !value) {
          return 'Expiry date is required for approved applications';
        }
        if (value && application.decisionDate && new Date(value) < new Date(application.decisionDate)) {
          return 'Expiry date cannot be before decision date';
        }
        break;
      
      // case 'currentStatus':
        if (application.status === 'Approved' && !value) {
          return 'Current status is required for approved applications';
        }
        break;
    }
    return null;
  };

  const handleFieldChange = (field: keyof VisaApplication, value: any) => {
    // Sanitize the value before updating
    const sanitizedValue = field === 'notes' || field === 'rejectionReason' || 
                          field === 'uciNumber' || field === 'applicationNumber' || 
                          field === 'visaType' ? 
                          sanitizeVisaApplicationData({ [field]: value })[field] : value;
    
    // Ensure currentStatus is never empty - default to 'Valid' if empty
    // let finalValue = field === 'currentStatus' && !sanitizedValue ? 'Valid' : sanitizedValue;
    let finalValue = sanitizedValue;
    
    // Convert empty strings to undefined for optional date fields
    if ((field === 'decisionDate' || field === 'expiryDate') && finalValue === '') {
      finalValue = undefined;
    }
    
    const newApplication = { ...application, [field]: finalValue };
    onChange(newApplication);

    // Validate the field
    const error = validateField(field, finalValue);
    setErrors(prev => ({
      ...prev,
      [field]: error || ''
    }));
  };

  const handleRejectionReasonChange = (reason: string) => {
    const finalReason = reason === 'Other' ? customRejectionReason : reason;
    handleFieldChange('rejectionReason', finalReason);
  };

  const handleDocumentsChange = (urls: string[]) => {
    handleFieldChange('documents', urls);
  };

  // Clear dependent fields when status changes
  useEffect(() => {
    if (application.status !== 'Rejected') {
      handleFieldChange('rejectionReason', '');
    }
    if (application.status !== 'Approved') {
      handleFieldChange('expiryDate', undefined);
      // Don't clear currentStatus, keep it as 'Valid' by default
    }
  }, [application.status]);

  return (
    <div className="border border-gray-200 rounded-lg p-6 bg-white">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          Application {index + 1}
        </h3>
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="p-1 text-gray-400 hover:text-red-500 transition-colors"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* UCI Number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            UCI Number *
          </label>
          <input
            type="text"
            value={application.uciNumber || ''}
            onChange={(e) => handleFieldChange('uciNumber', e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter UCI number"
            required
          />
          {errors.uciNumber && (
            <p className="text-red-500 text-sm mt-1">{errors.uciNumber}</p>
          )}
        </div>

        {/* Application Number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Application Number *
          </label>
          <input
            type="text"
            value={application.applicationNumber || ''}
            onChange={(e) => handleFieldChange('applicationNumber', e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter application number"
            required
          />
          {errors.applicationNumber && (
            <p className="text-red-500 text-sm mt-1">{errors.applicationNumber}</p>
          )}
        </div>

        {/* Visa Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Visa Type *
          </label>
          <select
            value={application.visaType}
            onChange={(e) => handleFieldChange('visaType', e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
            <option value="">Select visa type</option>
            {countryInfo.visaTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
          {errors.visaType && (
            <p className="text-red-500 text-sm mt-1">{errors.visaType}</p>
          )}
        </div>

        {/* Application Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Application Date *
          </label>
          <input
            type="date"
            value={application.applicationDate}
            onChange={(e) => handleFieldChange('applicationDate', e.target.value)}
            max={new Date().toISOString().split('T')[0]}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
          {errors.applicationDate && (
            <p className="text-red-500 text-sm mt-1">{errors.applicationDate}</p>
          )}
        </div>

        {/* Status */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Status *
          </label>
          <select
            value={application.status}
            onChange={(e) => handleFieldChange('status', e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
            <option value="">Select status</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Pending">Pending</option>
            <option value="Withdrawn">Withdrawn</option>
          </select>
          {errors.status && (
            <p className="text-red-500 text-sm mt-1">{errors.status}</p>
          )}
        </div>

        {/* Decision Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Decision Date {application.status !== 'Pending' ? '*' : ''}
          </label>
          <input
            type="date"
            value={application.decisionDate || ''}
            onChange={(e) => handleFieldChange('decisionDate', e.target.value)}
            disabled={application.status === 'Pending'}
            className={`w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
              application.status === 'Pending' ? 'bg-gray-100' : ''
            }`}
            required={application.status !== 'Pending'}
          />
          {errors.decisionDate && (
            <p className="text-red-500 text-sm mt-1">{errors.decisionDate}</p>
          )}
        </div>

        {/* Rejection Reason - Only show if rejected */}
        {application.status === 'Rejected' && (
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rejection Reason *
            </label>
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {REJECTION_REASONS.map(reason => (
                  <label key={reason} className="flex items-center">
                    <input
                      type="radio"
                      name={`rejectionReason_${index}`}
                      value={reason}
                      checked={application.rejectionReason === reason || (reason === 'Other' && !!customRejectionReason)}
                      onChange={(e) => handleRejectionReasonChange(e.target.value)}
                      className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">{reason}</span>
                  </label>
                ))}
              </div>
              {application.rejectionReason === 'Other' && (
                <div>
                  <input
                    type="text"
                    value={customRejectionReason}
                    onChange={(e) => setCustomRejectionReason(e.target.value)}
                    placeholder="Please specify the rejection reason"
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              )}
            </div>
            {errors.rejectionReason && (
              <p className="text-red-500 text-sm mt-1">{errors.rejectionReason}</p>
            )}
          </div>
        )}

        {/* Expiry Date - Only show if approved */}
        {application.status === 'Approved' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Expiry Date *
            </label>
            <input
              type="date"
              value={application.expiryDate || ''}
              onChange={(e) => handleFieldChange('expiryDate', e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
            {errors.expiryDate && (
              <p className="text-red-500 text-sm mt-1">{errors.expiryDate}</p>
            )}
          </div>
        )}

        {/* Current Status - Only show if approved */}
        {application.status === 'Approved' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Current Status *
            </label>
            <select
              value=""
              onChange={() => {}}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            >
              <option value="">Select current status</option>
              <option value="Valid">Valid</option>
              <option value="Expired">Expired</option>
              <option value="Cancelled">Cancelled</option>
            </select>
            {errors.currentStatus && (
              <p className="text-red-500 text-sm mt-1">{errors.currentStatus}</p>
            )}
          </div>
        )}

        {/* Notes */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Additional Notes (Optional)
          </label>
          <textarea
            value={application.notes || ''}
            onChange={(e) => handleFieldChange('notes', e.target.value)}
            rows={3}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Any additional information about this application"
          />
        </div>

        {/* Document Upload */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Supporting Documents (Optional)
          </label>
          <FileUpload
            accept=".pdf,.jpg,.jpeg,.png"
            multiple
            maxFiles={3}
            maxSize={10}
            value={application.documents || []}
            onChange={handleDocumentsChange}
          />
        </div>
      </div>
    </div>
  );
};

export default ApplicationForm;
