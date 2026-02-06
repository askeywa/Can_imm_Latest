/**
 * Personal Information Page - Tabbed Layout
 * Contains Personal Info, Education, Work, and Travel sections as tabs
 */

import React, { useState, useEffect, lazy, Suspense } from 'react';
import { 
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ArrowLeftIcon,
  AcademicCapIcon,
  BriefcaseIcon,
  GlobeAltIcon
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../../stores/auth-store';
import { useViewAs } from '../../contexts/ViewAsContext';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { usePersonalInfo } from '../../hooks/usePersonalInfo';
import { useAutoSave } from '../../hooks/useAutoSave';

// Lazy load tab components for code splitting
const PersonalDetailsTab = lazy(() => import('../../components/personal-info/tabs/PersonalDetailsTab').then(module => ({ default: module.PersonalDetailsTab })));
const LanguagePassportTab = lazy(() => import('../../components/personal-info/tabs/LanguagePassportTab').then(module => ({ default: module.LanguagePassportTab })));
const EducationTab = lazy(() => import('../../components/personal-info/tabs/EducationTab').then(module => ({ default: module.EducationTab })));
const WorkTab = lazy(() => import('../../components/personal-info/tabs/WorkTab').then(module => ({ default: module.WorkTab })));
const TravelTab = lazy(() => import('../../components/personal-info/tabs/TravelTab').then(module => ({ default: module.TravelTab })));

type TabType = 'personal' | 'language-passport' | 'education' | 'new-work' | 'new-travel';

// Loading component for lazy-loaded tabs
const TabLoadingSpinner: React.FC = () => (
  <div className="flex items-center justify-center py-12">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
    <span className="ml-3 text-gray-600">Loading...</span>
  </div>
);

const PersonalInfoPage: React.FC = () => {
  const { user, token } = useAuthStore();
  const { isViewAsMode, viewingUserName, exitViewAsMode } = useViewAs();
  const [activeTab, setActiveTab] = useState<TabType>('personal');
  
  // Use the custom hook for personal info management
  const {
    personalInfo,
    isLoading,
    error,
    successMessage,
    validationErrors,
    handleInputChange,
    clearMessages
  } = usePersonalInfo();

  // Improved auto-save with proper debouncing
  const { 
    error: autoSaveError, 
    clearError: clearAutoSaveError
  } = useAutoSave(personalInfo, {
    delay: 3000, // 3-second debounce
    onSave: async (data) => {
      try {
        const updateData = {
          firstName: data.firstName,
          lastName: data.lastName,
          personalInfo: data
        };
        
        await fetch('http://localhost:5000/api/v1/client/my-profile', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(updateData)
        });
        
        // Success - no return value needed
      } catch (error) {
        console.error('Auto-save failed:', error);
        throw error; // Re-throw to be handled by useAutoSave
      }
    },
    enabled: true
  });

  // Clear messages when component unmounts or user navigates away
  useEffect(() => {
    return () => {
      clearMessages();
      clearAutoSaveError();
    };
  }, [clearMessages, clearAutoSaveError]);

  // Note: Memoized data is now handled in individual tab components for better code splitting


  // Tab navigation
  const tabs = [
    { id: 'personal' as TabType, label: 'Personal Info', icon: CheckCircleIcon },
    { id: 'language-passport' as TabType, label: 'Language & Passport', icon: CheckCircleIcon },
    { id: 'education' as TabType, label: 'Education', icon: AcademicCapIcon },
    { id: 'new-work' as TabType, label: 'Work Experience', icon: BriefcaseIcon },
    { id: 'new-travel' as TabType, label: 'Travel History', icon: GlobeAltIcon }
  ];

  if (isLoading) {
    return (
      <DashboardLayout userType="client" userName={user?.firstName || 'Client'}>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      userType="client"
      userName={user?.firstName || 'Client'}
      tenantName={user?.tenantName}
    >
      <div className={`${isViewAsMode ? 'px-6 py-4' : 'max-w-7xl mx-auto px-4 lg:px-6 py-6'}`}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Personal Information</h1>
            <p className="text-sm text-gray-600 mt-2">
              Complete your personal details, education, work experience, and travel history
            </p>
          </div>
          {isViewAsMode && (
            <button
              onClick={exitViewAsMode}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              Back to Tenants
            </button>
          )}
        </div>

        {/* ViewAs Mode Banner */}
        {isViewAsMode && (
          <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CheckCircleIcon className="h-5 w-5 text-blue-400" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-blue-800">
                  <strong>Viewing as:</strong> {viewingUserName} (Client)
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Messages */}
        {(error || successMessage || autoSaveError) && (
          <div className="mt-6 space-y-2">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex">
                  <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">Error</h3>
                    <div className="mt-2 text-sm text-red-700">{error}</div>
                  </div>
                </div>
              </div>
            )}
            
            {successMessage && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex">
                  <CheckCircleIcon className="h-5 w-5 text-green-400" />
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-green-800">Success</h3>
                    <div className="mt-2 text-sm text-green-700">{successMessage}</div>
                  </div>
                </div>
              </div>
            )}
            
            {autoSaveError && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex">
                  <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400" />
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-yellow-800">Auto-save Warning</h3>
                    <div className="mt-2 text-sm text-yellow-700">{autoSaveError}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab Navigation */}
        <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="border-b border-gray-200">
            <nav className="flex flex-wrap px-6" aria-label="Tabs">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`${
                      activeTab === tab.id
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 mr-8`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="mt-6 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <Suspense fallback={<TabLoadingSpinner />}>
            {activeTab === 'personal' && (
              <PersonalDetailsTab
                personalInfo={personalInfo}
                handleInputChange={handleInputChange}
                validationErrors={validationErrors}
              />
            )}
            {activeTab === 'language-passport' && (
              <LanguagePassportTab
                personalInfo={personalInfo}
                handleInputChange={handleInputChange}
                validationErrors={validationErrors}
              />
            )}
            {activeTab === 'education' && (
              <EducationTab
                personalInfo={personalInfo}
                handleInputChange={handleInputChange}
                validationErrors={validationErrors}
              />
            )}
            {activeTab === 'new-work' && (
              <WorkTab
                personalInfo={personalInfo}
                handleInputChange={handleInputChange}
                validationErrors={validationErrors}
              />
            )}
            {activeTab === 'new-travel' && (
              <TravelTab
                personalInfo={personalInfo}
                handleInputChange={handleInputChange}
                validationErrors={validationErrors}
              />
            )}

          </Suspense>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default PersonalInfoPage;