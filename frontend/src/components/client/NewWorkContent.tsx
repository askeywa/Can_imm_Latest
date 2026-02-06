import React, { useEffect, useState } from 'react';
import {
  PlusIcon,
  PencilIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import { apiClient } from '../../services/api-client';
import { toast } from 'react-hot-toast';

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

const CANADIAN_PROVINCES = [
  'Alberta', 'British Columbia', 'Manitoba', 'New Brunswick', 'Newfoundland and Labrador',
  'Nova Scotia', 'Ontario', 'Prince Edward Island', 'Quebec', 'Saskatchewan',
  'Northwest Territories', 'Nunavut', 'Yukon'
];

interface WorkRecord {
  id: string;
  fromYear: string;
  fromMonth: string;
  toYear: string;
  toMonth: string;
  occupation: string;
  companyName: string;
  city: string;
  country: string;
  province: string;
}

interface WorkApplication {
  id: string;
  title: string;
  records: WorkRecord[];
}

interface WorkData {
  hasWorkExperience: boolean;
  applications: WorkApplication[];
}

class WorkExperienceAPI {
  async getWorkData(): Promise<WorkData> {
    try {
      const response = await apiClient.get(`/client/work-data?ts=${Date.now()}`);
      const data = (response.data as any) || {};

      if (data.workRecords && !data.applications) {
        return {
          hasWorkExperience: data.hasWorkExperience || false,
          applications: data.workRecords.length > 0 ? [{
            id: `app_${Date.now()}`,
            title: 'Application 1',
            records: data.workRecords.map((record: any) => ({
              id: String(record.id || Date.now().toString()),
              fromYear: record.fromYear || '',
              fromMonth: record.fromMonth || '',
              toYear: record.toYear || '',
              toMonth: record.toMonth || '',
              occupation: record.occupation || '',
              companyName: record.companyName || '',
              city: record.city || '',
              country: record.country || '',
              province: record.province || ''
            }))
          }] : []
        };
      }

      return {
        hasWorkExperience: data.hasWorkExperience || false,
        applications: Array.isArray(data.applications) ? data.applications : []
      };
    } catch (error) {
      console.error('Error fetching work data:', error);
      return { hasWorkExperience: false, applications: [] };
    }
  }

  async saveWorkData(data: WorkData): Promise<boolean> {
    try {
      const response = await apiClient.put('/client/work-data', data);
      return response.success === true;
    } catch (error) {
      console.error('Error saving work data:', error);
      return false;
    }
  }

  async deleteWorkApplication(applicationId: string): Promise<boolean> {
    try {
      const response = await apiClient.delete(`/client/work-data/application/${applicationId}`);
      return response.success === true;
    } catch (error) {
      console.error('Error deleting work application:', error);
      return false;
    }
  }
}

export const WorkExperienceApplications: React.FC = () => {
  const [workData, setWorkData] = useState<WorkData>({
    hasWorkExperience: false,
    applications: []
  });
  const [isLoading, setIsLoading] = useState(true);
  const [editMode, setEditMode] = useState<Record<string, boolean>>({});
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [savingIds, setSavingIds] = useState<Set<string>>(new Set());

  const api = new WorkExperienceAPI();

  useEffect(() => {
    loadWorkData();
  }, []);

  const loadWorkData = async () => {
    try {
      setIsLoading(true);
      const data = await api.getWorkData();
      const applications = Array.isArray(data.applications) ? data.applications : [];
      setWorkData({
        hasWorkExperience: applications.length > 0,
        applications
      });
    } catch (error) {
      toast.error('Failed to load work experience');
    } finally {
      setIsLoading(false);
    }
  };

  const createEmptyRecord = (): WorkRecord => ({
    id: Date.now().toString(),
    fromYear: '',
    fromMonth: '',
    toYear: '',
    toMonth: '',
    occupation: '',
    companyName: '',
    city: '',
    country: '',
    province: ''
  });

  const createEmptyApplication = (): WorkApplication => {
    const appNum = workData.applications.length + 1;
    return {
      id: `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: `Application ${appNum}`,
      records: [createEmptyRecord()]
    };
  };

  const handleAddApplication = () => {
    const newApp = createEmptyApplication();
    setWorkData(prev => ({
      hasWorkExperience: true,
      applications: [...prev.applications, newApp]
    }));
    setEditMode(prev => ({ ...prev, [newApp.id]: true }));
    setTimeout(() => {
      const element = document.getElementById(`work-app-${newApp.id}`);
      element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleAddRecord = (appId: string) => {
    const newRecord = createEmptyRecord();
    setWorkData(prev => ({
      ...prev,
      applications: prev.applications.map(app =>
        app.id === appId
          ? { ...app, records: [...app.records, newRecord] }
          : app
      )
    }));
  };

  const handleRemoveRecord = (appId: string, recordId: string) => {
    setWorkData(prev => ({
      ...prev,
      applications: prev.applications.map(app => {
        if (app.id !== appId) return app;
        if (app.records.length <= 1) {
          toast.error('At least one work record is required');
          return app;
        }
        return {
          ...app,
          records: app.records.filter(record => record.id !== recordId)
        };
      })
    }));
  };

  const handleRecordChange = (appId: string, recordId: string, field: keyof WorkRecord, value: string) => {
    setWorkData(prev => ({
      ...prev,
      applications: prev.applications.map(app => {
        if (app.id !== appId) return app;
        return {
          ...app,
          records: app.records.map(record => {
            if (record.id !== recordId) return record;
            const updatedRecord = { ...record, [field]: value };
            if (field === 'country' && value !== 'Canada') {
              updatedRecord.province = '';
            }
            return updatedRecord;
          })
        };
      })
    }));
  };

  const handleToggleCollapse = (appId: string) => {
    setCollapsed(prev => ({ ...prev, [appId]: !prev[appId] }));
  };

  const handleToggleEdit = (appId: string) => {
    setEditMode(prev => ({ ...prev, [appId]: !prev[appId] }));
  };

  const handleRemoveApplication = async (appId: string) => {
    if (!confirm('Are you sure you want to delete this work experience application?')) {
      return;
    }

    try {
      const isUnsaved = appId.startsWith('temp_');

      if (isUnsaved) {
        setWorkData(prev => {
          const filtered = prev.applications.filter(app => app.id !== appId);
          return {
            hasWorkExperience: filtered.length > 0,
            applications: filtered
          };
        });
        setEditMode(prev => {
          const next = { ...prev };
          delete next[appId];
          return next;
        });
        toast.success('Unsaved application removed');
        return;
      }

      const success = await api.deleteWorkApplication(appId);
      if (success) {
        await loadWorkData();
        setEditMode(prev => {
          const next = { ...prev };
          delete next[appId];
          return next;
        });
        toast.success('Work experience application deleted successfully');
      } else {
        toast.error('Failed to delete application');
      }
    } catch (error) {
      console.error('Delete work application error:', error);
      toast.error('Failed to delete application');
    }
  };

  const handleSave = async (appId: string) => {
    try {
      setSavingIds(prev => new Set(prev).add(appId));
      const payload: WorkData = {
        hasWorkExperience: workData.applications.length > 0,
        applications: workData.applications
      };
      const success = await api.saveWorkData(payload);
      if (success) {
        await loadWorkData();
        setEditMode({});
        toast.success('Work experience saved successfully!');
      } else {
        toast.error('Failed to save work experience');
      }
    } catch (error) {
      console.error('Save work experience error:', error);
      toast.error('Failed to save work experience');
    } finally {
      setSavingIds(prev => {
        const next = new Set(prev);
        next.delete(appId);
        return next;
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const hasApplications = workData.applications.length > 0;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Work Experience</h3>
          <p className="text-sm text-gray-600">Manage work experience applications with detailed records.</p>
        </div>

        <div className="p-6">
          {!hasApplications ? (
            <div className="text-center py-12 bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg">
              <p className="text-gray-600 mb-4">No work experience applications yet.</p>
              <button
                type="button"
                onClick={handleAddApplication}
                className="px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
              >
                + Add Application
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {workData.applications.map((app) => {
                  const isEditing = editMode[app.id];
                  const isCollapsed = collapsed[app.id];
                  const isSaving = savingIds.has(app.id);

                  return (
                    <div
                      key={app.id}
                      id={`work-app-${app.id}`}
                      className={`border rounded-lg ${isEditing ? 'bg-white shadow-md' : 'bg-gray-50'} p-4`}
                    >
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
                          <button
                            type="button"
                            onClick={() => handleToggleCollapse(app.id)}
                            className="p-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100"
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
                            className="p-2 text-gray-600 hover:text-blue-600 rounded-lg hover:bg-blue-50"
                            title={isEditing ? 'Close edit mode' : 'Edit application'}
                          >
                            <PencilIcon className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveApplication(app.id)}
                            className="p-2 text-gray-600 hover:text-red-600 rounded-lg hover:bg-red-50"
                            title="Delete application"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {(isEditing || !isCollapsed) && (
                        <div className="space-y-4">
                          {isEditing ? (
                            <>
                              {app.records.map((record, index) => (
                                <div key={record.id} className={index > 0 ? 'pt-4 border-t border-gray-300' : ''}>
                                  <div className="flex items-center justify-between mb-3">
                                    <div className="text-sm font-medium text-gray-900 px-3 py-2 bg-blue-50 rounded-md border border-blue-200">
                                      Work Record {index + 1}
                                    </div>
                                    {app.records.length > 1 && (
                                      <button
                                        type="button"
                                        onClick={() => handleRemoveRecord(app.id, record.id)}
                                        className="text-sm text-red-600 hover:text-red-800"
                                      >
                                        Remove
                                      </button>
                                    )}
                                  </div>
                                  <div className="grid grid-cols-12 gap-3">
                                    <div className="col-span-2">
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
                                    <div className="col-span-2">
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
                                    <div className="col-span-4">
                                      <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Occupation
                                      </label>
                                      <input
                                        type="text"
                                        value={record.occupation}
                                        onChange={(e) => handleRecordChange(app.id, record.id, 'occupation', e.target.value)}
                                        className="w-full px-2 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                                      />
                                    </div>
                                    <div className="col-span-4">
                                      <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Company Name
                                      </label>
                                      <input
                                        type="text"
                                        value={record.companyName}
                                        onChange={(e) => handleRecordChange(app.id, record.id, 'companyName', e.target.value)}
                                        className="w-full px-2 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                                      />
                                    </div>
                                    <div className="col-span-2">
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
                                    <div className="col-span-2">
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
                                        <option value="">Select</option>
                                        {COUNTRIES_LIST.map(country => (
                                          <option key={country} value={country}>{country}</option>
                                        ))}
                                      </select>
                                    </div>
                                    <div className="col-span-2">
                                      <label className="block text-xs font-medium text-gray-700 mb-1">
                                        City/Town
                                      </label>
                                      <input
                                        type="text"
                                        value={record.city}
                                        onChange={(e) => handleRecordChange(app.id, record.id, 'city', e.target.value)}
                                        className="w-full px-2 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                                      />
                                    </div>
                                    <div className="col-span-3">
                                      <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Province/State
                                      </label>
                                      {record.country === 'Canada' ? (
                                        <select
                                          value={record.province}
                                          onChange={(e) => handleRecordChange(app.id, record.id, 'province', e.target.value)}
                                          className="w-full px-2 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                                        >
                                          <option value="">Select</option>
                                          {CANADIAN_PROVINCES.map(province => (
                                            <option key={province} value={province}>{province}</option>
                                          ))}
                                        </select>
                                      ) : (
                                        <input
                                          type="text"
                                          value={record.province}
                                          onChange={(e) => handleRecordChange(app.id, record.id, 'province', e.target.value)}
                                          className="w-full px-2 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                                          placeholder={record.country ? 'Enter province/state' : 'Select country first'}
                                          disabled={!record.country}
                                        />
                                      )}
                                    </div>
                                  </div>
                                </div>
                              ))}

                              <div className="pt-4">
                                <button
                                  type="button"
                                  onClick={() => handleAddRecord(app.id)}
                                  className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-800"
                                >
                                  <PlusIcon className="w-4 h-4 mr-2" /> Add Work Record
                                </button>
                              </div>

                              <div className="flex justify-end">
                                <button
                                  type="button"
                                  onClick={() => handleSave(app.id)}
                                  disabled={isSaving}
                                  className="px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
                                >
                                  {isSaving ? 'Saving…' : 'Save Application'}
                                </button>
                              </div>
                            </>
                          ) : (
                            <div className="space-y-4">
                              {app.records.map((record, index) => (
                                <div key={record.id} className={index > 0 ? 'pt-4 border-t border-gray-300' : ''}>
                                  <div className="text-sm font-medium text-gray-900 mb-3 px-3 py-2 bg-blue-50 rounded-md border border-blue-200">
                                    Work Record {index + 1}
                                  </div>
                                  <div className="grid grid-cols-12 gap-3 text-sm">
                                    <div className="col-span-2">
                                      <label className="block text-xs font-medium text-gray-700 mb-1">From Year</label>
                                      <div className="w-full px-2 py-2 bg-gray-50 border border-gray-300 rounded-md">
                                        {record.fromYear || 'Not provided'}
                                      </div>
                                    </div>
                                    <div className="col-span-2">
                                      <label className="block text-xs font-medium text-gray-700 mb-1">From Month</label>
                                      <div className="w-full px-2 py-2 bg-gray-50 border border-gray-300 rounded-md">
                                        {record.fromMonth || 'Not provided'}
                                      </div>
                                    </div>
                                    <div className="col-span-4">
                                      <label className="block text-xs font-medium text-gray-700 mb-1">Occupation</label>
                                      <div className="w-full px-2 py-2 bg-gray-50 border border-gray-300 rounded-md">
                                        {record.occupation || 'Not provided'}
                                      </div>
                                    </div>
                                    <div className="col-span-4">
                                      <label className="block text-xs font-medium text-gray-700 mb-1">Company</label>
                                      <div className="w-full px-2 py-2 bg-gray-50 border border-gray-300 rounded-md">
                                        {record.companyName || 'Not provided'}
                                      </div>
                                    </div>
                                    <div className="col-span-2">
                                      <label className="block text-xs font-medium text-gray-700 mb-1">To Year</label>
                                      <div className="w-full px-2 py-2 bg-gray-50 border border-gray-300 rounded-md">
                                        {record.toYear || 'Not provided'}
                                      </div>
                                    </div>
                                    <div className="col-span-2">
                                      <label className="block text-xs font-medium text-gray-700 mb-1">To Month</label>
                                      <div className="w-full px-2 py-2 bg-gray-50 border border-gray-300 rounded-md">
                                        {record.toMonth || 'Not provided'}
                                      </div>
                                    </div>
                                    <div className="col-span-3">
                                      <label className="block text-xs font-medium text-gray-700 mb-1">Country</label>
                                      <div className="w-full px-2 py-2 bg-gray-50 border border-gray-300 rounded-md">
                                        {record.country || 'Not provided'}
                                      </div>
                                    </div>
                                    <div className="col-span-2">
                                      <label className="block text-xs font-medium text-gray-700 mb-1">City/Town</label>
                                      <div className="w-full px-2 py-2 bg-gray-50 border border-gray-300 rounded-md">
                                        {record.city || 'Not provided'}
                                      </div>
                                    </div>
                                    <div className="col-span-3">
                                      <label className="block text-xs font-medium text-gray-700 mb-1">Province/State</label>
                                      <div className="w-full px-2 py-2 bg-gray-50 border border-gray-300 rounded-md">
                                        {record.province || 'Not provided'}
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

              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={handleAddApplication}
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-800"
                >
                  <PlusIcon className="w-4 h-4 mr-2" /> Add Application
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkExperienceApplications;
