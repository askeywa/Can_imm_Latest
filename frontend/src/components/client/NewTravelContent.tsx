/**
 * New Travel History Content Component
 * Fresh implementation using the same approach as EducationContent.tsx
 */

import React, { useState, useEffect } from 'react';
import DOMPurify from 'dompurify';
import { 
  PlusIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { apiClient } from '../../services/api-client';

// Constants
const COUNTRIES_LIST = [
  'Afghanistan', 'Albania', 'Algeria', 'Andorra', 'Angola', 'Antigua and Barbuda', 'Argentina', 'Armenia', 'Australia', 'Austria', 'Azerbaijan',
  'Bahamas', 'Bahrain', 'Bangladesh', 'Barbados', 'Belarus', 'Belgium', 'Belize', 'Benin', 'Bhutan', 'Bolivia', 'Bosnia and Herzegovina', 'Botswana', 'Brazil', 'Brunei', 'Bulgaria', 'Burkina Faso', 'Burundi',
  'Cambodia', 'Cameroon', 'Canada', 'Cape Verde', 'Central African Republic', 'Chad', 'Chile', 'China', 'Colombia', 'Comoros', 'Congo', 'Costa Rica', 'Croatia', 'Cuba', 'Cyprus', 'Czech Republic',
  'Denmark', 'Djibouti', 'Dominica', 'Dominican Republic',
  'Ecuador', 'Egypt', 'El Salvador', 'Equatorial Guinea', 'Eritrea', 'Estonia', 'Ethiopia',
  'Fiji', 'Finland', 'France',
  'Gabon', 'Gambia', 'Georgia', 'Germany', 'Ghana', 'Greece', 'Grenada', 'Guatemala', 'Guinea', 'Guinea-Bissau', 'Guyana',
  'Haiti', 'Honduras', 'Hungary',
  'Iceland', 'India', 'Indonesia', 'Iran', 'Iraq', 'Ireland', 'Israel', 'Italy', 'Ivory Coast',
  'Jamaica', 'Japan', 'Jordan',
  'Kazakhstan', 'Kenya', 'Kiribati', 'Kuwait', 'Kyrgyzstan',
  'Laos', 'Latvia', 'Lebanon', 'Lesotho', 'Liberia', 'Libya', 'Liechtenstein', 'Lithuania', 'Luxembourg',
  'Madagascar', 'Malawi', 'Malaysia', 'Maldives', 'Mali', 'Malta', 'Marshall Islands', 'Mauritania', 'Mauritius', 'Mexico', 'Micronesia', 'Moldova', 'Monaco', 'Mongolia', 'Montenegro', 'Morocco', 'Mozambique', 'Myanmar',
  'Namibia', 'Nauru', 'Nepal', 'Netherlands', 'New Zealand', 'Nicaragua', 'Niger', 'Nigeria', 'North Korea', 'North Macedonia', 'Norway',
  'Oman',
  'Pakistan', 'Palau', 'Palestine', 'Panama', 'Papua New Guinea', 'Paraguay', 'Peru', 'Philippines', 'Poland', 'Portugal',
  'Qatar',
  'Romania', 'Russia', 'Rwanda',
  'Saint Kitts and Nevis', 'Saint Lucia', 'Saint Vincent and the Grenadines', 'Samoa', 'San Marino', 'Sao Tome and Principe', 'Saudi Arabia', 'Senegal', 'Serbia', 'Seychelles', 'Sierra Leone', 'Singapore', 'Slovakia', 'Slovenia', 'Solomon Islands', 'Somalia', 'South Africa', 'South Korea', 'South Sudan', 'Spain', 'Sri Lanka', 'Sudan', 'Suriname', 'Sweden', 'Switzerland', 'Syria',
  'Taiwan', 'Tajikistan', 'Tanzania', 'Thailand', 'Timor-Leste', 'Togo', 'Tonga', 'Trinidad and Tobago', 'Tunisia', 'Turkey', 'Turkmenistan', 'Tuvalu',
  'Uganda', 'Ukraine', 'United Arab Emirates', 'United Kingdom', 'United States', 'Uruguay', 'Uzbekistan',
  'Vanuatu', 'Vatican City', 'Venezuela', 'Vietnam',
  'Yemen',
  'Zambia', 'Zimbabwe'
];

// Interfaces
interface TravelRecord {
  id: string;
  fromYear: string;
  fromMonth: string;
  toYear: string;
  toMonth: string;
  country: string;
  location: string;
  purpose: string;
}

interface TravelData {
  hasTravelHistory: boolean;
  travelRecords: TravelRecord[];
}

// API Service
class TravelAPI {
  async getTravelData(): Promise<TravelData> {
    try {
      const response = await apiClient.get('/client/travel-data');
      return (response.data as TravelData) || { hasTravelHistory: false, travelRecords: [] };
    } catch (error) {
      console.error('Error fetching travel data:', error);
      return { hasTravelHistory: false, travelRecords: [] };
    }
  }

  async saveTravelData(data: TravelData): Promise<boolean> {
    try {
      const response = await apiClient.put('/client/travel-data', data);
      return response.success === true;
    } catch (error) {
      console.error('Error saving travel data:', error);
      return false;
    }
  }
}

// Main Component
export const NewTravelContent: React.FC = () => {
  // State
  const [travelData, setTravelData] = useState<TravelData>({
    hasTravelHistory: false,
    travelRecords: []
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // API instance
  const api = new TravelAPI();

  // Load data on mount
  useEffect(() => {
    loadTravelData();
  }, []);

  const loadTravelData = async () => {
    try {
      setIsLoading(true);
      const data = await api.getTravelData();
      
      // Ensure we have at least one empty record if user has travel history
      if (data.hasTravelHistory && data.travelRecords.length === 0) {
        data.travelRecords = [createEmptyRecord()];
      }
      
      setTravelData(data);
    } catch (error) {
      console.error('Failed to load travel data:', error);
      setMessage({ type: 'error', text: 'Failed to load travel data' });
    } finally {
      setIsLoading(false);
    }
  };

  const createEmptyRecord = (): TravelRecord => ({
    id: Date.now().toString(),
    fromYear: '',
    fromMonth: '',
    toYear: '',
    toMonth: '',
    country: '',
    location: '',
    purpose: ''
  });

  const handleTravelHistoryChange = (hasHistory: boolean) => {
    setTravelData(prev => ({
      ...prev,
      hasTravelHistory: hasHistory
    }));
  };

  const handleAddRecord = () => {
    const newRecord = createEmptyRecord();
    setTravelData(prev => ({
      ...prev,
      travelRecords: [...prev.travelRecords, newRecord]
    }));
  };

  const handleRemoveRecord = (id: string) => {
    if (travelData.travelRecords.length <= 1) {
      setMessage({ type: 'error', text: 'At least one travel record is required' });
      return;
    }
    
    setTravelData(prev => ({
      ...prev,
      travelRecords: prev.travelRecords.filter(record => record.id !== id)
    }));
  };

  const handleRecordChange = (id: string, field: keyof TravelRecord, value: string) => {
    setTravelData(prev => ({
      ...prev,
      travelRecords: prev.travelRecords.map(record => 
        record.id === id ? { ...record, [field]: value } : record
      )
    }));
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      setMessage(null);
      
      const success = await api.saveTravelData(travelData);
      
      if (success) {
        setMessage({ type: 'success', text: 'Travel history saved successfully!' });
      } else {
        setMessage({ type: 'error', text: 'Failed to save travel history' });
      }
    } catch (error) {
      console.error('Save error:', error);
      setMessage({ type: 'error', text: 'Failed to save travel history' });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(3)].map((_, index) => (
            <div key={index} className="h-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Success Message */}
      {message?.type === 'success' && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <CheckCircleIcon className="h-5 w-5 text-green-400" />
            <p className="ml-2 text-sm text-green-800">{DOMPurify.sanitize(message.text)}</p>
          </div>
        </div>
      )}

      {/* Error Message */}
      {message?.type === 'error' && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
            <p className="ml-2 text-sm text-red-800">{DOMPurify.sanitize(message.text)}</p>
          </div>
        </div>
      )}

      {/* Travel History Section */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">TRAVEL HISTORY</h3>
          {travelData.hasTravelHistory && (
            <button
              onClick={handleAddRecord}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              <PlusIcon className="h-4 w-4" />
              + Add Travel Record
            </button>
          )}
        </div>
        
        {/* Travel History Question */}
        <div className="mb-6">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
            Do you have any travel history?
          </p>
          <div className="flex gap-6">
            <label className="flex items-center">
              <input
                type="radio"
                name="travelHistory"
                checked={!travelData.hasTravelHistory}
                onChange={() => handleTravelHistoryChange(false)}
                className="mr-2"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">* No</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="travelHistory"
                checked={travelData.hasTravelHistory}
                onChange={() => handleTravelHistoryChange(true)}
                className="mr-2"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">* Yes</span>
            </label>
          </div>
        </div>

        {/* Travel History Details Section */}
        {travelData.hasTravelHistory && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              If you answered "yes", provide details of your travel history.
            </p>
            
            {/* Travel Records */}
            <div className="space-y-4">
              {travelData.travelRecords.map((record, index) => (
                <div key={record.id} className="border border-gray-300 dark:border-gray-600 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Travel Record {index + 1}
                    </span>
                    {travelData.travelRecords.length > 1 && (
                      <button
                        onClick={() => handleRemoveRecord(record.id)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  
                  {/* Form Fields - 8-column layout */}
                  <div className="space-y-4">
                    {/* First Row */}
                    <div className="grid grid-cols-8 gap-2">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">From Year</label>
                        <input
                          type="text"
                          placeholder="YYYY"
                          value={record.fromYear}
                          onChange={(e) => handleRecordChange(record.id, 'fromYear', e.target.value)}
                          className="w-full px-2 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">From Month</label>
                        <input
                          type="text"
                          placeholder="MM"
                          value={record.fromMonth}
                          onChange={(e) => handleRecordChange(record.id, 'fromMonth', e.target.value)}
                          className="w-full px-2 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">To Year</label>
                        <input
                          type="text"
                          placeholder="YYYY"
                          value={record.toYear}
                          onChange={(e) => handleRecordChange(record.id, 'toYear', e.target.value)}
                          className="w-full px-2 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">To Month</label>
                        <input
                          type="text"
                          placeholder="MM"
                          value={record.toMonth}
                          onChange={(e) => handleRecordChange(record.id, 'toMonth', e.target.value)}
                          className="w-full px-2 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Country</label>
                        <select
                          value={record.country}
                          onChange={(e) => handleRecordChange(record.id, 'country', e.target.value)}
                          className="w-full px-2 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        >
                          <option value="">Select Country</option>
                          {COUNTRIES_LIST.map((country) => (
                            <option key={country} value={country}>{country}</option>
                          ))}
                        </select>
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Location/City</label>
                        <input
                          type="text"
                          value={record.location}
                          onChange={(e) => handleRecordChange(record.id, 'location', e.target.value)}
                          className="w-full px-2 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        />
                      </div>
                    </div>

                    {/* Second Row */}
                    <div className="grid grid-cols-8 gap-2">
                      <div className="col-span-8">
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Purpose of Travel</label>
                        <input
                          type="text"
                          value={record.purpose}
                          onChange={(e) => handleRecordChange(record.id, 'purpose', e.target.value)}
                          className="w-full px-2 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded focus:ring-1 focus:ring-primary-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                          placeholder="e.g., Tourism, Business, Study, etc."
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Save Button */}
            <div className="flex justify-end mt-6">
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="px-6 py-2 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors"
              >
                {isSaving ? 'Saving...' : 'Save Travel History'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
