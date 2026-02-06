import React, { useState } from 'react';
import { COUNTRY_INFO, Country, CountryFormData } from '../../types/visa-history.types';
import { VisaApplication } from '../../types/visa-history.types';
import { fileUploadService } from '../../services/file-upload.service';
import { visaHistoryService } from '../../services/visa-history.service';
import { toast } from 'react-hot-toast';
import { CountryErrorBoundary } from '../CountryErrorBoundary';
import DeleteConfirmModal from '../modals/DeleteConfirmModal';
import 'flag-icons/css/flag-icons.min.css';

interface SimpleCountryTabsProps {
  className?: string;
}

export const SimpleCountryTabs: React.FC<SimpleCountryTabsProps> = ({
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState<Country>(() => {
    try {
      const savedTab = localStorage.getItem('activeVisaTab');
      const savedCountries = localStorage.getItem('selectedVisaCountries');
      
      if (savedTab && ['Canada', 'USA', 'UK', 'Australia', 'New Zealand', 'Other'].includes(savedTab)) {
        if (savedCountries) {
          const selectedCountries = JSON.parse(savedCountries);
          if (selectedCountries.includes(savedTab)) {
            return savedTab as Country;
          }
        }
      }
      
      if (savedCountries) {
        const selectedCountries = JSON.parse(savedCountries);
        if (selectedCountries.length > 0) {
          return selectedCountries[0] as Country;
        }
      }
    } catch (error) {
      console.error('Error loading active tab:', error);
    }
    return 'Canada';
  });

  const [uploadingFiles, setUploadingFiles] = useState<Record<string, boolean>>({});
  const [uploadError, setUploadError] = useState<Record<string, string>>({});
  const [uploadSuccess, setUploadSuccess] = useState<Record<string, string>>({});
  const [showExpandedCountries, setShowExpandedCountries] = useState(false);
  const [applicationEditMode, setApplicationEditMode] = useState<Record<string, boolean>>({});
  const [applicationCollapsed, setApplicationCollapsed] = useState<Record<string, boolean>>({});
  const [loadingCountries, setLoadingCountries] = useState<Set<Country>>(new Set());
  const [savingApplications, setSavingApplications] = useState<Set<string>>(new Set());
  const [rejectionReasonAnimation, setRejectionReasonAnimation] = useState<Record<string, boolean>>({});
  const [noDataMessage, setNoDataMessage] = useState<Record<Country, boolean>>({} as Record<Country, boolean>);
  const [loadErrors, setLoadErrors] = useState<Record<Country, boolean>>({} as Record<Country, boolean>);
  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; appId: string | null; appName: string; country: Country | null }>({
    isOpen: false,
    appId: null,
    appName: '',
    country: null
  });
  
  const [selectedCountries, setSelectedCountries] = useState<Set<Country>>(() => {
    try {
      const saved = localStorage.getItem('selectedVisaCountries');
      if (saved) {
        const parsed = JSON.parse(saved);
        return new Set(parsed);
      }
    } catch (error) {
      console.error('Error loading selected countries:', error);
    }
    return new Set();
  });

  const [countriesWithDataHistory, setCountriesWithDataHistory] = useState<Set<Country>>(() => {
    try {
      const saved = localStorage.getItem('countriesWithDataHistory');
      if (saved) {
        const parsed = JSON.parse(saved);
        return new Set(parsed);
      }
    } catch (error) {
      console.error('Error loading countries with data history:', error);
    }
    return new Set();
  });

  // Initialize state as empty - always load from database
  const [countryData, setCountryData] = useState<Record<Country, CountryFormData>>(() => ({
    Canada: { hasVisaHistory: null, applications: [] },
    USA: { hasVisaHistory: null, applications: [] },
    UK: { hasVisaHistory: null, applications: [] },
    Australia: { hasVisaHistory: null, applications: [] },
    'New Zealand': { hasVisaHistory: null, applications: [] },
    Other: { hasVisaHistory: null, applications: [] }
  }));


  const debugCountryData = () => {
    console.log('=== COUNTRY DATA DEBUG ===');
    (Object.keys(countryData) as Country[]).forEach(country => {
      const data = countryData[country];
      console.log(`${country}:`, {
        hasVisaHistory: data.hasVisaHistory,
        applicationsCount: data.applications?.length || 0,
        applications: data.applications
      });
    });
    console.log('========================');
  };

  const loadCountryDataFromDatabase = async (country: Country) => {
    console.log(`🔄 Loading data for ${country} from database...`);
    setLoadingCountries(prev => new Set(prev).add(country));
    setNoDataMessage(prev => ({ ...prev, [country]: false }));
    setLoadErrors(prev => ({ ...prev, [country]: false }));

    try {
      const applications = await visaHistoryService.getCountryApplications(country);
      console.log(`📥 Loaded ${applications.length} applications for ${country}:`, applications);
      
      if (applications.length === 0) {
        // No data found - automatically create a new application
        console.log(`❌ No data found for ${country}, creating new application...`);
        setNoDataMessage(prev => ({ ...prev, [country]: false }));
        
        const newApplication: VisaApplication = {
          id: `temp_${country}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          country,
          uciNumber: '',
          applicationNumber: '',
          visaType: '',
          applicationDate: '',
          status: '',
          decisionDate: '',
          expiryDate: '',
          rejectionReason: '',
          additionalNotes: '',
          documents: []
        };
        
        setCountryData(prev => ({
          ...prev,
          [country]: {
            hasVisaHistory: true,
            applications: [newApplication]
          }
        }));
        
        // Auto-open the new application in edit mode
        setApplicationEditMode(prev => ({
          ...prev,
          [`${country}_0`]: true
        }));
        
        setCountriesWithDataHistory(prev => new Set(prev).add(country));
        console.log(`✅ Created new application for ${country}`);
      } else {
        // Data found - load it
        console.log(`✅ Data found for ${country}, loading into state...`);
        setNoDataMessage(prev => ({ ...prev, [country]: false }));
        setCountryData(prev => ({
          ...prev,
          [country]: {
            hasVisaHistory: true,
            applications: applications
          }
        }));
        console.log(`✅ Data loaded for ${country} into state`);
      }
    } catch (error) {
      console.error(`❌ Error loading data for ${country}:`, error);
      setLoadErrors(prev => ({ ...prev, [country]: true }));
      
      // Set empty data on error
      setCountryData(prev => ({
        ...prev,
        [country]: {
          hasVisaHistory: false,
          applications: []
        }
      }));
    } finally {
      setLoadingCountries(prev => {
        const newSet = new Set(prev);
        newSet.delete(country);
        return newSet;
      });
    }
  };

  const saveApplication = async (country: Country, applicationIndex: number) => {
    const applicationId = `${country}_${applicationIndex}`;
    const application = countryData[country].applications[applicationIndex];
    
    if (!application) {
      toast.error('Application data not found');
      return;
    }

    setSavingApplications(prev => new Set(prev).add(applicationId));

    try {
      // Check if this is a new application or updating existing one
      const isNewApplication = !application.id || application.id.startsWith('temp_');
      
      let savedApplication: VisaApplication;
      
      if (isNewApplication) {
        // Create new application
        savedApplication = await visaHistoryService.saveApplication(country, application);
      } else {
        // Update existing application
        savedApplication = await visaHistoryService.updateApplication(country, application.id, application);
      }

      // Update local state with the saved application (including new ID)
      setCountryData(prev => ({
        ...prev,
        [country]: {
          ...prev[country],
          applications: prev[country].applications.map((app, index) => 
            index === applicationIndex ? savedApplication : app
          )
        }
      }));

      // Switch to read-only mode
      setApplicationEditMode(prev => ({
        ...prev,
        [applicationId]: false
      }));

      // Clear no data message if it was showing
      setNoDataMessage(prev => ({ ...prev, [country]: false }));

      toast.success(`Application ${isNewApplication ? 'saved' : 'updated'} successfully!`);
      console.log(`Saved application ${applicationIndex} for ${country} to database`);

    } catch (error) {
      console.error(`Error saving application for ${country}:`, error);
      toast.error(`Failed to save application. Please try again.`);
    } finally {
      setSavingApplications(prev => {
        const newSet = new Set(prev);
        newSet.delete(applicationId);
        return newSet;
      });
    }
  };

  const editApplication = (country: Country, applicationIndex: number) => {
    const applicationId = `${country}_${applicationIndex}`;
    setApplicationEditMode(prev => ({
      ...prev,
      [applicationId]: true
    }));
    console.log(`Editing application ${applicationIndex} for ${country}`);
  };

  const handleDeleteClick = (country: Country, applicationIndex: number) => {
    const application = countryData[country].applications[applicationIndex];
    if (!application) {
      toast.error('Application not found');
      return;
    }

    const appName = application.applicationNumber || application.uciNumber || 'this application';
    setDeleteModal({
      isOpen: true,
      appId: application.id || `temp_${country}_${applicationIndex}`,
      appName,
      country
    });
  };

  const confirmDelete = async () => {
    if (!deleteModal.appId || !deleteModal.country) return;
    
    const applicationIndex = countryData[deleteModal.country].applications.findIndex(app => 
      (app.id || `temp_${deleteModal.country}_${Date.now()}`) === deleteModal.appId
    );
    
    if (applicationIndex === -1) {
      console.log('❌ Application not found in local state');
      setDeleteModal({ isOpen: false, appId: null, appName: '', country: null });
      return;
    }

    const application = countryData[deleteModal.country].applications[applicationIndex];
    const applicationKey = application.id || `temp_${deleteModal.country}_${applicationIndex}`;

    // If it's a new application (not saved to database), just remove from local state
    if (!application.id || application.id.startsWith('temp_')) {
      setCountryData(prev => ({
        ...prev,
        [deleteModal.country!]: {
          ...prev[deleteModal.country!],
          applications: prev[deleteModal.country!].applications.filter((_, index) => index !== applicationIndex)
        }
      }));
      
      setApplicationEditMode(prev => {
        const newEditMode = { ...prev };
        delete newEditMode[applicationKey];
        return newEditMode;
      });
      
      toast.success('Unsaved Application removed');
      setDeleteModal({ isOpen: false, appId: null, appName: '', country: null });
      return;
    }

    try {
      // Delete from database
      console.log(`🗑️ Deleting application ${application.id} for ${deleteModal.country}`);
      await visaHistoryService.deleteApplication(deleteModal.country, application.id);
      
      // Reload data from database to ensure sync
      console.log(`🔄 Reloading data from database after delete...`);
      await loadCountryDataFromDatabase(deleteModal.country);

      // Clear edit mode
      setApplicationEditMode(prev => {
        const newEditMode = { ...prev };
        delete newEditMode[applicationKey];
        return newEditMode;
      });

      toast.success('Application deleted successfully!');
      console.log(`✅ Deleted application from database`);

    } catch (error) {
      console.error(`❌ Error deleting application:`, error);
      toast.error('Failed to delete application. Please try again.');
    } finally {
      setDeleteModal({ isOpen: false, appId: null, appName: '', country: null });
    }
  };

  const isApplicationInEditMode = (country: Country, applicationIndex: number): boolean => {
    const applicationId = `${country}_${applicationIndex}`;
    return applicationEditMode[applicationId] !== false;
  };

  const isApplicationCollapsed = (country: Country, applicationIndex: number): boolean => {
    const applicationId = `${country}_${applicationIndex}`;
    return applicationCollapsed[applicationId] === true;
  };

  const toggleApplicationCollapse = (country: Country, applicationIndex: number) => {
    const applicationId = `${country}_${applicationIndex}`;
    setApplicationCollapsed(prev => ({
      ...prev,
      [applicationId]: !prev[applicationId]
    }));
  };

  // localStorage sync removed - database is now the single source of truth
  // Country data is loaded fresh from database when needed

  React.useEffect(() => {
    try {
      localStorage.setItem('activeVisaTab', activeTab);
    } catch (error) {
      console.error('Error saving active tab to localStorage:', error);
    }
  }, [activeTab]);

  React.useEffect(() => {
    try {
      localStorage.setItem('selectedVisaCountries', JSON.stringify(Array.from(selectedCountries)));
    } catch (error) {
      console.error('Error saving selected countries to localStorage:', error);
    }
  }, [selectedCountries]);

  React.useEffect(() => {
    try {
      localStorage.setItem('countriesWithDataHistory', JSON.stringify(Array.from(countriesWithDataHistory)));
    } catch (error) {
      console.error('Error saving countries with data history to localStorage:', error);
    }
  }, [countriesWithDataHistory]);

  React.useEffect(() => {
    if (selectedCountries.size > 0 && !selectedCountries.has(activeTab)) {
      const firstSelected = Array.from(selectedCountries)[0];
      setActiveTab(firstSelected);
    }
  }, [selectedCountries, activeTab]);

  React.useEffect(() => {
    const otherCountries: Country[] = ['USA', 'UK', 'Australia', 'New Zealand', 'Other'];
    const hasOtherCountries = otherCountries.some(country => selectedCountries.has(country));
    setShowExpandedCountries(hasOtherCountries);
  }, [selectedCountries]);

  const handleTabChange = (country: Country) => {
    setActiveTab(country);
  };

  const handleCountryCheckboxChange = (country: Country, checked: boolean) => {
      updateCountrySelection(country, checked);
  };

  const updateCountrySelection = async (country: Country, checked: boolean) => {
    console.log(`Updating country selection: ${country}, checked: ${checked}`);
    
    if (checked) {
      setSelectedCountries(prev => {
        const newSet = new Set(prev);
        newSet.add(country);
        console.log(`Added ${country} to selected countries`);
        
        if (newSet.size === 1) {
          setActiveTab(country);
        }
        
        return newSet;
      });
      
      // Load data from database - properly awaited
      try {
        await loadCountryDataFromDatabase(country);
        setTimeout(() => debugCountryData(), 100);
      } catch (error) {
        console.error(`Failed to load ${country} data:`, error);
        toast.error(`Failed to load data for ${country}. Please try again.`);
      }
    } else {
      setSelectedCountries(prev => {
        const newSet = new Set(prev);
        newSet.delete(country);
        console.log(`Removed ${country} from selected countries`);
        
        if (activeTab === country && newSet.size > 0) {
          const nextCountry = Array.from(newSet)[0];
          setActiveTab(nextCountry);
        }
        
        return newSet;
      });
      
      // Clear state when country is unchecked (will reload from database when checked again)
      setCountryData(prev => ({
        ...prev,
        [country]: { hasVisaHistory: null, applications: [] }
      }));
      
      // Clear loading and error states
      setNoDataMessage(prev => ({ ...prev, [country]: false }));
      setLoadingCountries(prev => {
        const newSet = new Set(prev);
        newSet.delete(country);
        return newSet;
      });
      
      // Clear from countries with data history
      setCountriesWithDataHistory(prev => {
        const newSet = new Set(prev);
        newSet.delete(country);
        return newSet;
      });
    }
  };

  const handleFileUpload = async (country: Country, applicationIndex: number, files: FileList) => {
    const fileArray = Array.from(files);
    const fileId = `${country}-${applicationIndex}`;
    
    if (fileArray.length > 5) {
      setUploadError(prev => ({ ...prev, [fileId]: 'Maximum 5 files allowed' }));
      return;
    }
    
    const maxSize = 10 * 1024 * 1024;
    const oversizedFiles = fileArray.filter(f => f.size > maxSize);
    if (oversizedFiles.length > 0) {
      setUploadError(prev => ({ 
        ...prev, 
        [fileId]: `Files too large: ${oversizedFiles.map(f => f.name).join(', ')}` 
      }));
      return;
    }
    
    setUploadingFiles(prev => ({ ...prev, [fileId]: true }));
    setUploadError(prev => ({ ...prev, [fileId]: '' }));
    setUploadSuccess(prev => ({ ...prev, [fileId]: '' }));
    
    try {
      const application = countryData[country].applications[applicationIndex];
      const context = {
        country: country,
        applicationIndex: applicationIndex,
        status: application.status || 'Draft',
        visaType: application.visaType
      };
      
      const uploadedFiles = await fileUploadService.uploadMultipleFiles(fileArray, context);
      const fileUrls = uploadedFiles.map(file => file.url);
      
      setCountryData(prev => ({
        ...prev,
        [country]: {
          ...prev[country],
          applications: prev[country].applications.map((app, index) => 
            index === applicationIndex 
              ? { ...app, documents: [...(app.documents || []), ...fileUrls] }
              : app
          )
        }
      }));
      
      const fileInput = document.getElementById(`file-upload-${country}-${applicationIndex}`) as HTMLInputElement;
      if (fileInput) {
        fileInput.value = '';
      }
      
      setUploadSuccess(prev => ({ 
        ...prev, 
        [fileId]: `Successfully uploaded ${uploadedFiles.length} file(s)` 
      }));
      
      setTimeout(() => {
        setUploadSuccess(prev => ({ ...prev, [fileId]: '' }));
      }, 3000);
    } catch (error) {
      console.error('File upload failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Upload failed. Please try again.';
      setUploadError(prev => ({ ...prev, [fileId]: errorMessage }));
    } finally {
      setUploadingFiles(prev => ({ ...prev, [fileId]: false }));
    }
  };

  const handleFileRemove = async (country: Country, applicationIndex: number, documentIndex: number) => {
    const currentApp = countryData[country].applications[applicationIndex];
    const fileToRemove = currentApp.documents?.[documentIndex];
    
    if (fileToRemove) {
      try {
        await fileUploadService.deleteFile(fileToRemove);
        console.log('File deleted from server:', fileToRemove);
      } catch (error) {
        console.error('Failed to delete file from server:', error);
      }
    }
    
    setCountryData(prev => ({
      ...prev,
      [country]: {
        ...prev[country],
        applications: prev[country].applications.map((app, index) => 
          index === applicationIndex 
            ? { 
                ...app, 
                documents: app.documents?.filter((_, docIndex) => docIndex !== documentIndex) || []
              }
            : app
        )
      }
    }));
  };

  const addApplication = (country: Country) => {
    const currentCountryData = countryData[country];
    console.log(`Adding application for country: ${country}`);

    const newApplication: VisaApplication = {
      id: `temp_${country}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      country,
      uciNumber: '',
      applicationNumber: '',
      visaType: '',
      applicationDate: '',
      status: '',
      decisionDate: '',
      expiryDate: '',
      rejectionReason: '',
      additionalNotes: '',
      documents: []
    };

    setCountryData(prev => {
      const newData = { ...prev };
      newData[country] = {
        ...newData[country],
        hasVisaHistory: true,
        applications: [...(newData[country].applications || []), newApplication]
      };
      console.log(`Updated ${country} data:`, newData[country]);
      return newData;
    });

    const newIndex = (currentCountryData?.applications?.length || 0);
    const applicationId = `${country}_${newIndex}`;
    setApplicationEditMode(prev => ({
      ...prev,
      [applicationId]: true
    }));

    setCountriesWithDataHistory(prev => new Set(prev).add(country));
  };

  const updateApplication = (country: Country, index: number, field: keyof VisaApplication, value: string) => {
    setCountryData(prev => ({
      ...prev,
      [country]: {
        ...prev[country],
        applications: prev[country].applications.map((app, i) => 
          i === index ? { ...app, [field]: value } : app
        )
      }
    }));
  };

  const formatUciNumber = (value: string): string => {
    const digits = value.replace(/\D/g, '');
    
    if (digits.length <= 8) {
      return digits.replace(/(\d{4})(\d{0,4})/, (_, p1, p2) => 
        p2 ? `${p1}-${p2}` : p1
      );
    } else if (digits.length <= 10) {
      const limitedDigits = digits.slice(0, 10);
      return limitedDigits.replace(/(\d{2})(\d{4})(\d{0,4})/, (_, p1, p2, p3) => {
        if (p3) return `${p1}-${p2}-${p3}`;
        if (p2) return `${p1}-${p2}`;
        return p1;
      });
    } else {
      const limitedDigits = digits.slice(0, 10);
      return limitedDigits.replace(/(\d{2})(\d{4})(\d{4})/, '$1-$2-$3');
    }
  };

  const formatApplicationNumber = (value: string): string => {
    const cleaned = value.replace(/[^A-Za-z0-9]/g, '');
    if (cleaned.length === 0) return '';
    
    const firstChar = cleaned[0].match(/[A-Za-z]/) ? cleaned[0] : '';
    const digits = cleaned.slice(1).replace(/\D/g, '').slice(0, 9);
    
    return firstChar + digits;
  };

  const handleUciNumberChange = (country: Country, index: number, value: string) => {
    const formatted = formatUciNumber(value);
    updateApplication(country, index, 'uciNumber', formatted);
  };

  const handleApplicationNumberChange = (country: Country, index: number, value: string) => {
    const formatted = formatApplicationNumber(value);
    updateApplication(country, index, 'applicationNumber', formatted);
  };


  const currentData = countryData[activeTab];

  return (
    <div className={`w-full ${className}`}>
      {/* Country Selection Checkboxes */}
        <div className="mb-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Select Countries to Review</h3>
            <p className="text-sm text-gray-600 mb-6">
              Please select the countries you had applied for visa applications in the last 10 years.
            </p>
          
          {/* Initial Two Cards Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Canada Card */}
            <label
              className={`
                ${selectedCountries.has('Canada')
                  ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                  : 'border-gray-300 bg-white hover:border-gray-400'
                }
                flex items-center gap-4 p-6 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md
              `}
            >
              <input
                type="checkbox"
                checked={selectedCountries.has('Canada')}
                onChange={(e) => handleCountryCheckboxChange('Canada', e.target.checked)}
                className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <div className="flex items-center gap-3 w-full">
                <div className="flex items-center justify-center" style={{ width: '24px', height: '24px' }}>
                  <span className="fi fi-ca" style={{ fontSize: '22px' }}></span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center w-full">
                    <span className="font-semibold text-lg text-gray-900">Canada</span>
                    {countryData['Canada'].hasVisaHistory && countryData['Canada'].applications.length > 0 && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 flex-shrink-0">
                        {countryData['Canada'].applications.length} application(s)
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">Most common for our clients</p>
                </div>
              </div>
            </label>

            {/* World Card */}
            <label
              className={`
                ${showExpandedCountries
                  ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                  : 'border-gray-300 bg-white hover:border-gray-400'
                }
                flex items-center gap-4 p-6 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md
              `}
            >
              <input
                type="checkbox"
                checked={showExpandedCountries}
                onChange={(e) => {
                  setShowExpandedCountries(e.target.checked);
                  if (!e.target.checked) {
                    // When hiding, uncheck all individual countries
                    (['USA', 'UK', 'Australia', 'New Zealand', 'Other'] as Country[]).forEach(country => {
                      if (selectedCountries.has(country)) {
                        handleCountryCheckboxChange(country, false);
                      }
                    });
                  }
                }}
                className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <div className="flex items-center gap-3 w-full">
                <div className="flex items-center justify-center" style={{ width: '24px', height: '24px' }}>
                  <span style={{ fontSize: '22px' }}>🌍</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center w-full">
                    <span className="font-semibold text-lg text-gray-900">Other Countries</span>
                    {(() => {
                      const otherCountries: Country[] = ['USA', 'UK', 'Australia', 'New Zealand', 'Other'];
                      const totalApplications = otherCountries.reduce((total, country) => {
                        return total + (countryData[country].applications?.length || 0);
                      }, 0);
                      return totalApplications > 0 ? (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 flex-shrink-0">
                          {totalApplications} application(s)
                        </span>
                      ) : null;
                    })()}
                  </div>
                  <p className="text-sm text-gray-600">USA, UK, Australia, New Zealand, Others</p>
                </div>
              </div>
            </label>
          </div>

          {/* Expanded Countries Layout */}
          {showExpandedCountries && (
            <div className="space-y-4">
              <div className="border-t border-gray-200 pt-4">
                <h4 className="text-md font-medium text-gray-900 mb-4">Select Specific Countries:</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                  {(['USA', 'UK', 'Australia', 'New Zealand', 'Other'] as Country[]).map(country => {
              const countryInfo = COUNTRY_INFO[country];
              const isSelected = selectedCountries.has(country);
              const hasData = countryData[country].hasVisaHistory && countryData[country].applications.length > 0;
              
              return (
                <label
                  key={country}
                  className={`
                    ${isSelected
                      ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                      : 'border-gray-300 bg-white hover:border-gray-400'
                    }
                          flex items-center gap-2 p-3 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md
                  `}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={(e) => handleCountryCheckboxChange(country, e.target.checked)}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <div className="flex items-center gap-2">
                          <div className="flex items-center justify-center" style={{ width: '18px', height: '18px' }}>
                            {country === 'USA' ? <span className="fi fi-us" style={{ fontSize: '16px' }}></span> :
                             country === 'UK' ? <span className="fi fi-gb" style={{ fontSize: '16px' }}></span> :
                             country === 'Australia' ? <span className="fi fi-au" style={{ fontSize: '16px' }}></span> :
                             country === 'New Zealand' ? <span className="fi fi-nz" style={{ fontSize: '16px' }}></span> :
                             <span style={{ fontSize: '16px' }}>🌍</span>}
                    </div>
                    <span className="font-medium text-sm">{countryInfo.name}</span>
                    {hasData && (
                            <span className="inline-flex items-center px-1 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {countryData[country].applications.length}
                      </span>
                    )}
                  </div>
                </label>
              );
            })}
          </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Selected Countries Content */}
      {selectedCountries.size > 0 && (
        <>
          {/* Country Tabs */}
          <div className="mb-6">
            <nav className="flex space-x-2" aria-label="Selected Country Tabs">
              {Array.from(selectedCountries).map((country: Country) => {
                const countryInfo = COUNTRY_INFO[country];
                const isActive = activeTab === country;
                const hasData = countryData[country].hasVisaHistory && countryData[country].applications.length > 0;
                
                return (
                  <button
                    key={country}
                    onClick={() => handleTabChange(country)}
                    className={`
                      ${isActive
                        ? 'border-blue-500 text-blue-600 bg-blue-50 shadow-lg ring-2 ring-blue-200'
                        : 'border-gray-300 text-gray-600 bg-white hover:text-gray-800 hover:border-gray-400 hover:shadow-md'
                      }
                      flex items-center justify-center gap-2 px-4 py-3 border-2 rounded-lg font-medium text-sm transition-all duration-200
                      whitespace-nowrap relative
                    `}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <div className="flex items-center justify-center" style={{ width: '20px', height: '20px' }}>
                      {country === 'Canada' ? <span className="fi fi-ca" style={{ fontSize: '18px' }}></span> :
                       country === 'USA' ? <span className="fi fi-us" style={{ fontSize: '18px' }}></span> :
                       country === 'UK' ? <span className="fi fi-gb" style={{ fontSize: '18px' }}></span> :
                       country === 'Australia' ? <span className="fi fi-au" style={{ fontSize: '18px' }}></span> :
                       country === 'New Zealand' ? <span className="fi fi-nz" style={{ fontSize: '18px' }}></span> :
                       <span style={{ fontSize: '18px' }}>🌍</span>}
                    </div>
                    <span className="font-medium">{countryInfo.name}</span>
                    {hasData && (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {countryData[country].applications.length}
                      </span>
                    )}
                    {isActive && (
                      <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-blue-500 rounded-full"></div>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Active Tab Content */}
          <CountryErrorBoundary 
            country={activeTab}
            onError={(error, errorInfo, country) => {
              console.error(`Error in ${country} section:`, error, errorInfo);
              // Could send to error tracking service here
            }}
          >
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="mb-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">
                    {COUNTRY_INFO[activeTab].name} Visa History
                  </h3>
                  {loadingCountries.has(activeTab) && (
                    <div className="flex items-center gap-2 text-sm text-blue-600">
                      <div className="animate-spin h-4 w-4 border-2 border-blue-600 rounded-full border-t-transparent" />
                      <span>Loading...</span>
                    </div>
                  )}
                </div>
              </div>

        {/* Visa History Information */}
        <div className="mb-6">
          <div className="flex items-center space-x-2 mb-3">
            <label className="text-sm font-medium text-gray-700">
              Visa Applications for {COUNTRY_INFO[activeTab].name} (Last 10 Years)
            </label>
            <div className="group relative">
              <svg className="w-4 h-4 text-gray-400 cursor-help" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
              </svg>
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 w-80 z-10">
                <strong>Last 10 Years:</strong> Include ALL visa applications to ANY country from 2014 to present. 
                Any type of visa: tourist, work, study, family, business, transit, etc. This helps us understand your complete immigration history.
              </div>
            </div>
          </div>
          <p className="text-sm text-gray-500 mb-4">
            Please provide details of any visa applications you made to {COUNTRY_INFO[activeTab].name} in the last 10 years.
            (Any type of visa - tourist, work, study, family, business, etc.)
          </p>
        </div>

        {/* Applications Section */}
        {selectedCountries.has(activeTab) && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h4 className="text-md font-medium text-gray-900">
                Visa Applications ({currentData.applications.length})
              </h4>
              <button
                type="button"
                onClick={() => addApplication(activeTab)}
                className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                + Add more applications
              </button>
            </div>

            {currentData.applications.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {loadingCountries.has(activeTab) ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mr-2"></div>
                    <p>Loading applications...</p>
                  </div>
                ) : loadErrors[activeTab] ? (
                  <div className="text-center">
                    <p className="text-red-600 mb-3">Failed to load data for {activeTab}</p>
                    <button
                      onClick={() => loadCountryDataFromDatabase(activeTab)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                    >
                      🔄 Retry Loading
                    </button>
                  </div>
                ) : noDataMessage[activeTab] ? (
                  <div>
                    <p className="text-gray-600 mb-2">No previous data found for {activeTab}</p>
                    <p className="text-sm text-blue-600">
                      💡 Click "Add more applications" to get started
                    </p>
                  </div>
                ) : (
                  <div>
                    <p>No applications added yet. Click "Add more applications" to get started.</p>
                    <p className="text-sm mt-2 text-blue-600">
                      💡 You can upload supporting documents after adding an application
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                    {currentData.applications.map((app, index) => {
                      const isEditMode = isApplicationInEditMode(activeTab, index);
                      
                      return (
                        <div key={app.id} className={`border rounded-lg p-6 ${isEditMode ? 'border-gray-200 bg-white' : 'border-gray-300 bg-gray-50 shadow-sm'}`}>
                          <div className="flex justify-between items-start mb-6">
                            <div className="flex items-center gap-3">
                              <h5 className="text-lg font-semibold text-gray-900">
                        Application {index + 1}
                      </h5>
                              {!isEditMode && (
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                  Saved
                                </span>
                              )}
                            </div>
                            
                            <div className="flex items-center gap-2">
                              {!isEditMode && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => toggleApplicationCollapse(activeTab, index)}
                                    className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
                                    title={isApplicationCollapsed(activeTab, index) ? "Expand Application" : "Collapse Application"}
                                  >
                                    <svg 
                                      className={`w-4 h-4 transition-transform duration-200 ${isApplicationCollapsed(activeTab, index) ? 'rotate-180' : ''}`} 
                                      fill="none" 
                                      stroke="currentColor" 
                                      viewBox="0 0 24 24"
                                    >
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => editApplication(activeTab, index)}
                                    className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                    title="Edit Application"
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                    </svg>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteClick(activeTab, index)}
                                    className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Delete Application"
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                  </button>
                                </>
                              )}
                              
                              {isEditMode && (
                      <button
                        type="button"
                        onClick={() => handleDeleteClick(activeTab, index)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Remove
                      </button>
                              )}
                            </div>
                    </div>
                    
                          {/* Content - Show only if not collapsed or in edit mode */}
                          {isEditMode || !isApplicationCollapsed(activeTab, index) ? (
                            <>
                              {isEditMode ? (
                                /* Edit Mode */
                                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          UCI Number *
                        </label>
                        <input
                          type="text"
                          value={app.uciNumber}
                          onChange={(e) => handleUciNumberChange(activeTab, index, e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="e.g., 12-3456-7890"
                          maxLength={12}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Application Number *
                        </label>
                        <input
                          type="text"
                          value={app.applicationNumber}
                          onChange={(e) => handleApplicationNumberChange(activeTab, index, e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="e.g., W309384718"
                          maxLength={10}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Visa Type *
                        </label>
                        <select
                          value={app.visaType}
                          onChange={(e) => updateApplication(activeTab, index, 'visaType', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Select Visa Type</option>
                          <option value="PR Application">PR Application</option>
                          <option value="Work Permit">Work Permit</option>
                          <option value="Study Permit">Study Permit</option>
                          <option value="Visitor Visa">Visitor Visa</option>
                          <option value="Express Entry">Express Entry</option>
                          <option value="Provincial Nominee">Provincial Nominee</option>
                          <option value="Family Sponsorship">Family Sponsorship</option>
                          <option value="Refugee">Refugee</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Application Date *
                        </label>
                        <input
                          type="date"
                          value={app.applicationDate}
                          onChange={(e) => updateApplication(activeTab, index, 'applicationDate', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Status *
                        </label>
                        <select
                          value={app.status}
                          onChange={(e) => updateApplication(activeTab, index, 'status', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Select status</option>
                          <option value="Approved">Approved</option>
                          <option value="Rejected">Rejected</option>
                          <option value="Pending">Pending</option>
                          <option value="Withdrawn">Withdrawn</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Decision Date *
                        </label>
                        <input
                          type="date"
                          value={app.decisionDate || ''}
                          onChange={(e) => updateApplication(activeTab, index, 'decisionDate', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                              {/* Conditional Fields */}
                    {app.status === 'Approved' && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Expiry Date *
                          </label>
                          <input
                            type="date"
                            value={app.expiryDate || ''}
                            onChange={(e) => updateApplication(activeTab, index, 'expiryDate', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                    )}

                    {app.status === 'Rejected' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Rejection Reason *
                          </label>
                          <select
                            value={app.rejectionReason || ''}
                            onChange={(e) => {
                              updateApplication(activeTab, index, 'rejectionReason', e.target.value);
                              // Stop animation once user selects an option
                              if (e.target.value) {
                                setRejectionReasonAnimation(prev => ({ ...prev, [app.id]: false }));
                              }
                            }}
                            className={`w-full px-3 py-2 border-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                              !app.rejectionReason && rejectionReasonAnimation[app.id] !== false
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-300'
                            }`}
                            style={
                              !app.rejectionReason && rejectionReasonAnimation[app.id] !== false
                                ? {
                                    animation: 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite'
                                  }
                                : undefined
                            }
                          >
                            <option value="">Select rejection reason</option>
                            <option value="Insufficient financial documentation">Insufficient financial documentation</option>
                            <option value="Medical inadmissibility">Medical inadmissibility</option>
                            <option value="Misrepresentation">Misrepresentation</option>
                            <option value="Incomplete application">Incomplete application</option>
                            <option value="Criminal inadmissibility">Criminal inadmissibility</option>
                            <option value="Ineligible program">Ineligible program</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                      </div>
                    )}

                    {/* Additional Notes */}
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Additional Notes (Optional)
                      </label>
                      <textarea
                        value={app.additionalNotes || ''}
                        onChange={(e) => updateApplication(activeTab, index, 'additionalNotes', e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter any additional notes or comments..."
                      />
                    </div>

                              {/* Supporting Documents Upload */}
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Supporting Documents (Optional)
                      </label>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                        <input
                          type="file"
                          multiple
                          accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                          onChange={(e) => {
                            if (e.target.files && e.target.files.length > 0) {
                              handleFileUpload(activeTab, index, e.target.files);
                            }
                          }}
                          className="hidden"
                          id={`file-upload-${activeTab}-${index}`}
                          disabled={uploadingFiles[`${activeTab}-${index}`]}
                        />
                        <label 
                          htmlFor={`file-upload-${activeTab}-${index}`}
                          className="cursor-pointer flex flex-col items-center"
                        >
                          <svg className="w-8 h-8 text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                          </svg>
                          <p className="text-sm text-gray-600 mb-1">
                            {uploadingFiles[`${activeTab}-${index}`] ? 'Uploading...' : 'Click to upload or drag and drop'}
                          </p>
                          <p className="text-xs text-gray-500">.pdf, .jpg, .jpeg, .png, .doc, .docx (max 10MB each, up to 5 files)</p>
                        </label>
                      </div>

                      {uploadError[`${activeTab}-${index}`] && (
                        <div className="mt-2 text-sm text-red-600 flex items-center">
                          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                          </svg>
                          {uploadError[`${activeTab}-${index}`]}
                        </div>
                      )}

                      {uploadSuccess[`${activeTab}-${index}`] && (
                        <div className="mt-2 text-sm text-green-600 flex items-center">
                          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          {uploadSuccess[`${activeTab}-${index}`]}
                        </div>
                      )}

                      {app.documents && app.documents.length > 0 && (
                        <div className="mt-4">
                          <h4 className="text-sm font-medium text-gray-700 mb-2">Uploaded Documents:</h4>
                          <div className="space-y-2">
                            {app.documents.map((doc, docIndex) => {
                              const generatedFilename = doc.split('/').pop() || `Document ${docIndex + 1}`;
                              const fullUrl = fileUploadService.getFileUrl(doc);
                              
                              return (
                                <div key={docIndex} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                                  <div className="flex items-center space-x-3">
                                              <div className="w-8 h-8 rounded-full flex items-center justify-center bg-blue-100">
                                                <span className="text-sm">📄</span>
                                    </div>
                                      <span className="text-sm text-gray-700 font-medium">
                                          {generatedFilename}
                                        </span>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <a
                                      href={fullUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-blue-600 hover:text-blue-800 text-sm"
                                    >
                                      View
                                    </a>
                                    <button
                                      onClick={() => handleFileRemove(activeTab, index, docIndex)}
                                      className="text-red-600 hover:text-red-800 text-sm"
                                    >
                                      Remove
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                              {/* Save Button */}
                              <div className="mt-6 pt-4 border-t border-gray-200 flex justify-end">
              <button
                type="button"
                                  onClick={() => saveApplication(activeTab, index)}
                                  disabled={savingApplications.has(`${activeTab}_${index}`)}
                                  className="px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                                  {savingApplications.has(`${activeTab}_${index}`) ? (
                                    <>
                                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                      Saving...
                                    </>
                                  ) : (
                                    'Save Application'
                                  )}
              </button>
                              </div>
                            </>
                          ) : (
                            /* Read-Only Mode - Table-like Structure with Form Field Borders */
                            <>
                              <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                      UCI Number *
                                    </label>
                                    <div className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md text-gray-900">
                                      {app.uciNumber || 'Not provided'}
                                    </div>
                                  </div>
                                  
                                  <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                      Application Number *
                                    </label>
                                    <div className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md text-gray-900">
                                      {app.applicationNumber || 'Not provided'}
                                    </div>
                                  </div>
                                  
                                  <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                      Visa Type *
                                    </label>
                                    <div className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md text-gray-900">
                                      {app.visaType || 'Not provided'}
                                    </div>
                                  </div>
                                  
                                  <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                      Application Date *
                                    </label>
                                    <div className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md text-gray-900">
                                      {app.applicationDate || 'Not provided'}
                                    </div>
                                  </div>
                                  
                                  <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                      Status *
                                    </label>
                                    <div className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md text-gray-900">
                                      {app.status || 'Not provided'}
                                    </div>
                                  </div>
                                  
                                  <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                      Decision Date *
                                    </label>
                                    <div className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md text-gray-900">
                                      {app.decisionDate || 'Not provided'}
                                    </div>
                                  </div>
                                </div>

                                {/* Conditional Fields */}
                                {app.status === 'Approved' && (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                      <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Expiry Date *
                                      </label>
                                      <div className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md text-gray-900">
                                        {app.expiryDate || 'Not provided'}
                                      </div>
            </div>
          </div>
        )}

                                {app.status === 'Rejected' && (
                                  <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-3">
                                      Rejection Reason *
                                    </label>
                                    <div className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md text-gray-900">
                                      {app.rejectionReason || 'Not provided'}
          </div>
                                  </div>
                                )}

                                {/* Additional Notes */}
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Additional Notes (Optional)
                                  </label>
                                  <div className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md text-gray-900 min-h-[80px]">
                                    {app.additionalNotes || 'No additional notes'}
              </div>
              </div>

                                {/* Supporting Documents */}
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Supporting Documents (Optional)
                                  </label>
                                  <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
                                    {app.documents && app.documents.length > 0 ? (
                                      <div className="space-y-2">
                                        <p className="text-sm text-gray-600 mb-2">Uploaded Documents:</p>
                                        {app.documents.map((doc, docIndex) => {
                                          const generatedFilename = doc.split('/').pop() || `Document ${docIndex + 1}`;
                                          const fullUrl = fileUploadService.getFileUrl(doc);
                                          
                                          return (
                                            <div key={docIndex} className="flex items-center justify-between bg-white p-2 rounded border">
                                              <span className="text-sm text-gray-700">{generatedFilename}</span>
                                              <a
                                                href={fullUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-blue-600 hover:text-blue-800 text-sm"
                                              >
                                                View
                                              </a>
              </div>
                                          );
                                        })}
            </div>
                                    ) : (
                                      <p className="text-sm text-gray-500">No documents uploaded</p>
                                    )}
          </div>
        </div>
                              </div>
                            </>
                          )}
                            </>
                          ) : (
                            /* Collapsed State - Show summary */
                            <div className="text-center py-4 text-gray-500">
                              <p className="text-sm">Click the expand button to view application details</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
            </div>
          </CountryErrorBoundary>
        </>
      )}

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, appId: null, appName: '', country: null })}
        onConfirm={confirmDelete}
        title="Delete Visa Application?"
        message={`Are you sure you want to delete the visa application "${deleteModal.appName}"? This action cannot be undone and all associated data will be permanently removed.`}
        itemName={deleteModal.appName}
        itemType="Application"
        isDeleting={false}
      />
    </div>
  );
};

export default SimpleCountryTabs;