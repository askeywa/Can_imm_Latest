/**
 * Client Dashboard Content (Main Area Only)
 * Extracted content from ClientDashboard for Super Admin view
 */

import React, { useState, useEffect, useCallback } from 'react';
import { 
  ExclamationTriangleIcon,
  CheckCircleIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';
import { apiClient } from '../../services/api-client';
import { ContentComponentProps } from '../../utils/dynamic-component-loader';

interface ApplicationData {
  id: string;
  type: string;
  status: string;
  submittedDate: string;
  lastUpdated: string;
  progress: number;
}

interface GetApplicationsResponse {
  applications: ApplicationData[];
}

const ClientDashboardContent: React.FC<ContentComponentProps> = ({ userId: _userId, tenantId: _tenantId }) => {
  const [applications, setApplications] = useState<ApplicationData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  /**
   * Load client's applications with proper cleanup
   */
  const loadApplications = useCallback(async (signal: AbortSignal): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await apiClient.get('/client/my-applications');

      if (signal.aborted) return;

      if (response.success && response.data) {
        const typedData = response.data as GetApplicationsResponse;
        setApplications(typedData.applications || []);
      } else {
        setError(response.error?.message || 'Failed to load applications');
      }
    } catch (err) {
      if (signal.aborted) return;
      
      // Only log in development
      if (process.env.NODE_ENV === 'development') {
        console.error('Error loading applications:', err);
      }
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      if (!signal.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const abortController = new AbortController();
    loadApplications(abortController.signal);

    // Cleanup function to prevent memory leaks
    return () => {
      abortController.abort();
    };
  }, [loadApplications, retryCount]);

  const getStatusIcon = useCallback((status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
      case 'pending':
        return <InformationCircleIcon className="h-5 w-5 text-yellow-500" />;
      case 'rejected':
        return <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />;
      default:
        return <InformationCircleIcon className="h-5 w-5 text-gray-500" />;
    }
  }, []);

  const getStatusColor = useCallback((status: string): string => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }, []);

  const handleRetry = useCallback(() => {
    setRetryCount(prev => prev + 1);
  }, []);

  return (
    <div className="px-6 py-4">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-900">My Dashboard</h1>
        <p className="text-sm text-gray-600">Manage your immigration application</p>
      </div>

      {/* Main Content */}
      {/* Application Status Card */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
        <h2 className="text-base font-semibold text-gray-900 mb-3">
          Application Status
        </h2>
        
        {isLoading ? (
          <div className="text-center py-6">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-2 text-sm text-gray-600">Loading applications...</p>
          </div>
        ) : error ? (
          <div className="text-center py-6">
            <div className="text-red-600">
              <ExclamationTriangleIcon className="w-8 h-8 mx-auto mb-3" />
              <p className="text-base font-medium">Error loading applications</p>
              <p className="text-sm">{error}</p>
            </div>
            <button
              onClick={handleRetry}
              className="mt-3 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : applications.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-gray-400 mb-4">
              <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-base font-semibold text-gray-900 mb-2">No applications found</h3>
            <p className="text-sm text-gray-600">
              You haven't submitted any applications yet.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {applications.map((application) => (
              <div key={application.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(application.status)}
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900">{application.type}</h3>
                      <p className="text-xs text-gray-500">
                        Submitted: {new Date(application.submittedDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(application.status)}`}>
                    {application.status}
                  </span>
                </div>
                
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-gray-600 mb-1">
                    <span>Progress</span>
                    <span>{application.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${application.progress}%` }}
                    ></div>
                  </div>
                </div>
                
                <p className="text-xs text-gray-500">
                  Last updated: {new Date(application.lastUpdated).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <h2 className="text-base font-semibold text-gray-900 mb-3">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <button className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
            <div className="text-sm font-medium text-gray-900">Upload Documents</div>
            <div className="text-xs text-gray-500">Submit required documents</div>
          </button>
          <button className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
            <div className="text-sm font-medium text-gray-900">Schedule Meeting</div>
            <div className="text-xs text-gray-500">Book consultation</div>
          </button>
          <button className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
            <div className="text-sm font-medium text-gray-900">View Messages</div>
            <div className="text-xs text-gray-500">Check communications</div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClientDashboardContent;
