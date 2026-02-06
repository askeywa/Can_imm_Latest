import React, { useState, useEffect } from 'react';
import { EyeIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuthStore } from '../../stores/auth-store';
import { useViewAs } from '../../contexts/ViewAsContext';
import { SimpleCountryTabs } from '../../components/forms/SimpleCountryTabs';
import { visaHistoryService } from '../../services/visa-history.service';
import { ErrorBoundary } from '../../components/ErrorBoundary';
import { Toaster } from 'react-hot-toast';

const VisaHistoryPage: React.FC = () => {
  const { user } = useAuthStore();
  const { isViewAsMode, viewingUserName, exitViewAsMode } = useViewAs();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load existing visa history data
  useEffect(() => {
    const loadVisaHistory = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        
        // Load from database
        await visaHistoryService.getVisaHistory();
        // setFormData(data);
      } catch (error) {
        console.error('Failed to load visa history:', error);
        setError(error instanceof Error ? error.message : 'Failed to load visa history');
        
        // Initialize with empty data on error
        // setFormData({
        //   hasVisaHistory: false,
        //   countries: [],
        //   applications: {}
        // });
      } finally {
        setIsLoading(false);
      }
    };

    loadVisaHistory();
  }, []);




  // Removed handleDataChangeWithSave to prevent duplicate save triggers
  // Auto-save is now handled by useAutoSave hook in child components


  if (isLoading) {
    return (
      <DashboardLayout
        userType="client"
        userName={user?.firstName || 'Client'}
        tenantName={user?.tenantName}
      >
        <div className={`${isViewAsMode ? 'px-6 py-4' : 'max-w-7xl mx-auto px-4 lg:px-6 py-6'}`}>
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600">Loading visa history...</span>
          </div>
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
            <h1 className="text-xl font-semibold text-gray-900">Visa History</h1>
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
          <div className="mt-6 mb-6 bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 p-4 rounded-r-lg">
            <div className="flex items-center">
              <EyeIcon className="h-5 w-5 text-blue-600 dark:text-blue-400 mr-3" />
              <div>
                <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
                  Super Admin View Mode
                </p>
                <p className="text-xs text-blue-600 dark:text-blue-300 mt-1">
                  You are viewing {viewingUserName}'s visa history. Data is read-only in this view.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Main Message Box */}
        <div className="mt-6 mb-6 p-3 bg-gray-50 rounded-lg border-l-4 border-gray-300">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">📋 Visa Applications History (Last 10 Years)</h2>
          <p className="text-sm text-gray-600">
            Please provide complete details of ALL visa applications you have made to ANY country in the last 10 years. Include any type of visa: tourist, work, study, family, business, etc. Don't forget to include applications to countries not listed here in the "Other" tab.
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  {error.includes('Authentication required') ? 'Authentication Required' : 'Database Connection Error'}
                </h3>
                <div className="mt-2 text-sm text-red-700">
                  <p><strong>Error:</strong> {error}</p>
                  {error.includes('Authentication required') ? (
                    <p className="mt-2"><strong>Action Required:</strong> Please log in to access visa history.</p>
                  ) : (
                    <p className="mt-2"><strong>Action Required:</strong> Please check your connection and try again.</p>
                  )}
                </div>
                <div className="mt-4 space-x-3">
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="bg-red-100 px-3 py-2 rounded-md text-sm font-medium text-red-800 hover:bg-red-200 transition-colors"
                  >
                    Retry
                  </button>
                  {error.includes('Authentication required') && (
                    <button
                      type="button"
                      onClick={() => window.location.href = '/login'}
                      className="bg-blue-100 px-3 py-2 rounded-md text-sm font-medium text-blue-800 hover:bg-blue-200 transition-colors"
                    >
                      Go to Login
                    </button>
                  )}
                  {!error.includes('Authentication required') && (
                    <button
                      type="button"
                      onClick={() => {
                        console.log('API Status Check:');
                        console.log('Backend URL:', import.meta.env.VITE_API_BASE_URL || '/api/v1');
                        console.log('Visa History Endpoint:', '/api/v1/client/visa-history');
                        console.log('Authentication:', user ? 'Logged in' : 'Not logged in');
                        console.log('Token:', user ? 'Present' : 'Missing');
                      }}
                      className="bg-blue-100 px-3 py-2 rounded-md text-sm font-medium text-blue-800 hover:bg-blue-200 transition-colors"
                    >
                      Debug Info
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}


        {/* Form Content */}
        <div className="mt-6">
          <SimpleCountryTabs />
        </div>
      </div>
      <Toaster />
    </DashboardLayout>
  );
};

// Wrap with ErrorBoundary
const VisaHistoryPageWithErrorBoundary: React.FC = () => (
  <ErrorBoundary
    onError={(error, errorInfo) => {
      console.error('VisaHistoryPage Error:', error, errorInfo);
      // You can add error tracking here (e.g., Sentry)
    }}
  >
    <VisaHistoryPage />
  </ErrorBoundary>
);

export default VisaHistoryPageWithErrorBoundary;
