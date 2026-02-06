/**
 * Travel History Applications Component
 * Manages multiple saved travel history applications similar to Visa History UI
 */

import React, { useState, useEffect } from 'react';
import { 
  PlusIcon,
  TrashIcon,
  PencilIcon,
  ChevronDownIcon,
  ChevronUpIcon
} from '@heroicons/react/24/outline';
import { apiClient } from '../../services/api-client';
import { toast } from 'react-hot-toast';

// Constants
const PURPOSE_OPTIONS = [
  'Tourism',
  'Business',
  'Work',
  'Study',
  'Visiting Family',
  'Visiting Friends',
  'Medical Treatment',
  'Transit',
  'Other'
];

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

interface TravelApplication {
  id: string;
  title: string; // e.g., "Application 1", "Application 2"
  records: TravelRecord[];
}

interface TravelData {
  hasTravelHistory: boolean;
  applications: TravelApplication[];
}

// API Service
class TravelHistoryAPI {
  async getTravelData(): Promise<TravelData> {
    try {
      // Append timestamp to prevent browser/frontend caching (same pattern as visa history)
      const response = await apiClient.get(`/client/travel-data?ts=${Date.now()}`);
      const data = (response.data as any) || {};
      
      // Convert old format (single array) to new format (applications)
      if (data.travelRecords && !data.applications) {
        return {
          hasTravelHistory: data.hasTravelHistory || false,
          applications: data.travelRecords.length > 0 ? [{
            id: `app_${Date.now()}`,
            title: 'Application 1',
            records: data.travelRecords
          }] : []
        };
      }
      
      return {
        hasTravelHistory: data.hasTravelHistory || false,
        applications: data.applications || []
      };
    } catch (error) {
      console.error('Error fetching travel data:', error);
      return { hasTravelHistory: false, applications: [] };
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

  async deleteTravelApplication(applicationId: string): Promise<boolean> {
    try {
      const response = await apiClient.delete(`/client/travel-data/application/${applicationId}`);
      return response.success === true;
    } catch (error) {
      console.error('Error deleting travel application:', error);
      return false;
    }
  }
}

// Main Component
export const TravelHistoryApplications: React.FC = () => {
  // State
  const [travelData, setTravelData] = useState<TravelData>({
    hasTravelHistory: false,
    applications: []
  });
  const [isLoading, setIsLoading] = useState(true);
  const [editMode, setEditMode] = useState<Record<string, boolean>>({});
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [savingIds, setSavingIds] = useState<Set<string>>(new Set());

  // API instance
  const api = new TravelHistoryAPI();

  // Load data on mount
  useEffect(() => {
    loadTravelData();
  }, []);

  const loadTravelData = async () => {
    try {
      setIsLoading(true);
      const data = await api.getTravelData();
      setTravelData(data);
    } catch (error) {
      console.error('Failed to load travel data:', error);
      toast.error('Failed to load travel history');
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

  const createEmptyApplication = (): TravelApplication => {
    const appNum = travelData.applications.length + 1;
    return {
      id: `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: `Application ${appNum}`,
      records: [createEmptyRecord()]
    };
  };

  const handleAddApplication = () => {
    const newApp = createEmptyApplication();
    setTravelData(prev => ({
      ...prev,
      applications: [...prev.applications, newApp]
    }));
    // Auto-open in edit mode
    setEditMode(prev => ({ ...prev, [newApp.id]: true }));
    // Scroll to new application
    setTimeout(() => {
      const element = document.getElementById(`travel-app-${newApp.id}`);
      element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleRemoveApplication = async (appId: string) => {
    if (!confirm('Are you sure you want to delete this travel history application?')) {
      return;
    }

    try {
      // Check if it's a temporary (unsaved) application
      const isUnsaved = appId.startsWith('temp_');
      
      if (isUnsaved) {
        // For unsaved applications, just remove from local state
        const updatedData = {
          ...travelData,
          applications: travelData.applications.filter(app => app.id !== appId)
        };
        setTravelData(updatedData);
        setEditMode(prev => {
          const newMode = { ...prev };
          delete newMode[appId];
          return newMode;
        });
        toast.success('Unsaved Application removed');
        return;
      }

      // For saved applications, use DELETE endpoint (same pattern as visa history)
      const success = await api.deleteTravelApplication(appId);
      
      if (success) {
        // Re-fetch data from server to ensure consistency (same pattern as visa history)
        await loadTravelData();
        setEditMode(prev => {
          const newMode = { ...prev };
          delete newMode[appId];
          return newMode;
        });
        toast.success('Travel history application deleted successfully');
      } else {
        toast.error('Failed to delete application');
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete application');
    }
  };

  const handleRecordChange = (appId: string, recordId: string, field: keyof TravelRecord, value: string) => {
    setTravelData(prev => ({
      ...prev,
      applications: prev.applications.map(app => 
        app.id === appId 
          ? {
              ...app,
              records: app.records.map(record =>
                record.id === recordId ? { ...record, [field]: value } : record
              )
            }
          : app
      )
    }));
  };

  const handleAddRecord = (appId: string) => {
    const newRecord = createEmptyRecord();
    setTravelData(prev => ({
      ...prev,
      applications: prev.applications.map(app =>
        app.id === appId
          ? { ...app, records: [...app.records, newRecord] }
          : app
      )
    }));
  };

  const handleRemoveRecord = (appId: string, recordId: string) => {
    const app = travelData.applications.find(a => a.id === appId);
    if (!app || app.records.length <= 1) {
      toast.error('At least one travel record is required');
      return;
    }

    setTravelData(prev => ({
      ...prev,
      applications: prev.applications.map(app =>
        app.id === appId
          ? { ...app, records: app.records.filter(record => record.id !== recordId) }
          : app
      )
    }));
  };

  const handleSave = async (appId: string) => {
    try {
      setSavingIds(prev => new Set(prev).add(appId));

      const success = await api.saveTravelData(travelData);
      
      if (success) {
        // Re-fetch data to get cleaned IDs from server (same pattern as visa history)
        await loadTravelData();
        // Close all edit modes after save (IDs may have changed from temp_ to app_)
        setEditMode({});
        toast.success('Travel history saved successfully!');
      } else {
        toast.error('Failed to save travel history');
      }
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Failed to save travel history');
    } finally {
      setSavingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(appId);
        return newSet;
      });
    }
  };

  const handleToggleCollapse = (appId: string) => {
    setCollapsed(prev => ({ ...prev, [appId]: !prev[appId] }));
  };

  const handleToggleEdit = (appId: string) => {
    setEditMode(prev => ({ ...prev, [appId]: !prev[appId] }));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mr-2" />
        <span className="text-gray-600">Loading travel history...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Applications List */}
      {travelData.applications.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <p className="text-gray-600 mb-4">No travel history applications yet.</p>
          <button
            type="button"
            onClick={handleAddApplication}
            className="px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
          >
            + Add Application
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {travelData.applications.map((app) => {
            const isEditing = editMode[app.id];
            const isCollapsed = collapsed[app.id];
            const isSaving = savingIds.has(app.id);

            return (
              <div 
                key={app.id} 
                id={`travel-app-${app.id}`}
                className={`border rounded-lg ${isEditing ? 'bg-white shadow-md' : 'bg-gray-50'} p-4`}
              >
                {/* Application Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <h4 className="text-md font-semibold text-gray-900">{app.title}</h4>
                    {!isEditing && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Saved
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {!isEditing && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleToggleCollapse(app.id)}
                          className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg"
                          title={isCollapsed ? 'Expand' : 'Collapse'}
                        >
                          {isCollapsed ? (
                            <ChevronDownIcon className="w-4 h-4" />
                          ) : (
                            <ChevronUpIcon className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleEdit(app.id)}
                          className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                          title="Edit"
                        >
                          <PencilIcon className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveApplication(app.id)}
                          className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg"
                          title="Delete"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Application Content */}
                {(isEditing || !isCollapsed) && (
                  <div className="space-y-4">
                    {isEditing ? (
                      <>
                        {/* Edit Mode - Show Records */}
                        {app.records.map((record, index) => (
                          <div key={record.id} className="border border-gray-300 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-4">
                              <span className="text-sm font-medium text-gray-700">
                                Travel Record {index + 1}
                              </span>
                              {app.records.length > 1 && (
                                <button
                                  onClick={() => handleRemoveRecord(app.id, record.id)}
                                  className="text-red-600 hover:text-red-800 text-sm"
                                >
                                  Remove
                                </button>
                              )}
                            </div>

                            {/* Form Fields - All in one line */}
                            <div className="grid grid-cols-12 gap-2">
                              <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                  From Year
                                </label>
                                <input
                                  type="text"
                                  placeholder="YYYY"
                                  value={record.fromYear}
                                  onChange={(e) => handleRecordChange(app.id, record.id, 'fromYear', e.target.value)}
                                  className="w-full px-2 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                  From Month
                                </label>
                                <input
                                  type="text"
                                  placeholder="MM"
                                  value={record.fromMonth}
                                  onChange={(e) => handleRecordChange(app.id, record.id, 'fromMonth', e.target.value)}
                                  className="w-full px-2 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                  To Year
                                </label>
                                <input
                                  type="text"
                                  placeholder="YYYY"
                                  value={record.toYear}
                                  onChange={(e) => handleRecordChange(app.id, record.id, 'toYear', e.target.value)}
                                  className="w-full px-2 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                  To Month
                                </label>
                                <input
                                  type="text"
                                  placeholder="MM"
                                  value={record.toMonth}
                                  onChange={(e) => handleRecordChange(app.id, record.id, 'toMonth', e.target.value)}
                                  className="w-full px-2 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                                />
                              </div>
                              <div className="col-span-3">
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                  Country
                                </label>
                                <select
                                  value={record.country}
                                  onChange={(e) => handleRecordChange(app.id, record.id, 'country', e.target.value)}
                                  className="w-full px-2 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                                >
                                  <option value="">Select Country</option>
                                  {COUNTRIES_LIST.map((country) => (
                                    <option key={country} value={country}>
                                      {country}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div className="col-span-2">
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                  Location/City
                                </label>
                                <input
                                  type="text"
                                  value={record.location}
                                  onChange={(e) => handleRecordChange(app.id, record.id, 'location', e.target.value)}
                                  className="w-full px-2 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                                />
                              </div>
                              <div className="col-span-3">
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                  Purpose of Travel
                                </label>
                                <select
                                  value={record.purpose}
                                  onChange={(e) => handleRecordChange(app.id, record.id, 'purpose', e.target.value)}
                                  className="w-full px-2 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                                >
                                  <option value="">Select Purpose</option>
                                  {PURPOSE_OPTIONS.map((purpose) => (
                                    <option key={purpose} value={purpose}>
                                      {purpose}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          </div>
                        ))}

                        {/* Add Record Button */}
                        <button
                          type="button"
                          onClick={() => handleAddRecord(app.id)}
                          className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 text-sm font-medium rounded-lg"
                        >
                          <PlusIcon className="h-4 w-4" />
                          + Add Travel Record
                        </button>

                        {/* Save Button */}
                        <div className="pt-4 border-t border-gray-200 flex justify-end">
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => handleSave(app.id)}
                            className="px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50"
                          >
                            {isSaving ? 'Saving…' : 'Save Application'}
                          </button>
                        </div>
                      </>
                    ) : (
                      /* Read-only Mode - All in one line */
                      <div className="space-y-4">
                        {app.records.map((record, index) => (
                          <div key={record.id} className={index > 0 ? 'pt-4 border-t border-gray-300' : ''}>
                            <div className="text-sm font-medium text-gray-900 mb-3 px-3 py-2 bg-blue-50 rounded-md border border-blue-200">
                              Travel Record {index + 1}
                            </div>
                            <div className="grid grid-cols-12 gap-2 text-sm">
                              <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                  From Year
                                </label>
                                <div className="w-full px-2 py-2 bg-gray-50 border border-gray-300 rounded-md">
                                  {record.fromYear || 'Not provided'}
                                </div>
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                  From Month
                                </label>
                                <div className="w-full px-2 py-2 bg-gray-50 border border-gray-300 rounded-md">
                                  {record.fromMonth || 'Not provided'}
                                </div>
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                  To Year
                                </label>
                                <div className="w-full px-2 py-2 bg-gray-50 border border-gray-300 rounded-md">
                                  {record.toYear || 'Not provided'}
                                </div>
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                  To Month
                                </label>
                                <div className="w-full px-2 py-2 bg-gray-50 border border-gray-300 rounded-md">
                                  {record.toMonth || 'Not provided'}
                                </div>
                              </div>
                              <div className="col-span-3">
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                  Country
                                </label>
                                <div className="w-full px-2 py-2 bg-gray-50 border border-gray-300 rounded-md">
                                  {record.country || 'Not provided'}
                                </div>
                              </div>
                              <div className="col-span-2">
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                  Location/City
                                </label>
                                <div className="w-full px-2 py-2 bg-gray-50 border border-gray-300 rounded-md">
                                  {record.location || 'Not provided'}
                                </div>
                              </div>
                              <div className="col-span-3">
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                  Purpose of Travel
                                </label>
                                <div className="w-full px-2 py-2 bg-gray-50 border border-gray-300 rounded-md">
                                  {record.purpose || 'Not provided'}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

