/**
 * Team Member Dashboard Content (Main Area Only)
 * Extracted content from TeamMemberDashboard for Super Admin view
 */

import React, { useState, useEffect, useCallback } from 'react';
import { 
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { apiClient } from '../../services/api-client';
import { ClientData } from '../../services/tenant-admin.service';
import { ContentComponentProps } from '../../utils/dynamic-component-loader';

interface GetClientsResponse {
  clients: ClientData[];
}

const TeamMemberDashboardContent: React.FC<ContentComponentProps> = ({ userId: _userId, tenantId: _tenantId }) => {
  const [clients, setClients] = useState<ClientData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  /**
   * Load team member's assigned clients with proper cleanup
   */
  const loadMyClients = useCallback(async (signal: AbortSignal): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await apiClient.get('/team-member/my-clients');

      if (signal.aborted) return;

      if (response.success && response.data) {
        const typedData = response.data as GetClientsResponse;
        setClients(typedData.clients || []);
      } else {
        setError(response.error?.message || 'Failed to load clients');
      }
    } catch (err) {
      if (signal.aborted) return;
      
      // Only log in development
      if (process.env.NODE_ENV === 'development') {
        console.error('Error loading team member clients:', err);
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
    loadMyClients(abortController.signal);

    // Cleanup function to prevent memory leaks
    return () => {
      abortController.abort();
    };
  }, [loadMyClients, retryCount]);

  const handleRetry = useCallback(() => {
    setRetryCount(prev => prev + 1);
  }, []);

  return (
    <div className="px-6 py-4">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-900">Team Member Dashboard</h1>
        <p className="text-sm text-gray-600">View and manage your assigned clients</p>
      </div>

      {/* Main Content */}
      {/* Stats Cards - Professional dashboard style */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-white border border-gray-200 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-gray-900">{clients.length}</div>
          <div className="text-sm text-gray-600">Assigned Clients</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-gray-900">
            {clients.filter(c => c.status === 'active').length}
          </div>
          <div className="text-sm text-gray-600">Active Clients</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-gray-900">
            {clients.filter(c => c.status === 'pending').length}
          </div>
          <div className="text-sm text-gray-600">Pending Clients</div>
        </div>
      </div>

      {/* My Clients Section */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-200">
          <h2 className="text-base font-semibold text-gray-900">Assigned Clients</h2>
          <p className="text-sm text-gray-600 mt-1">
            View-only access to clients assigned to you
          </p>
        </div>

        <div className="p-4">
          {isLoading ? (
            <div className="text-center py-6">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600 mx-auto"></div>
              <p className="mt-2 text-sm text-gray-600">Loading clients...</p>
            </div>
          ) : error ? (
          <div className="text-center py-6">
            <div className="text-red-600">
              <ExclamationTriangleIcon className="w-8 h-8 mx-auto mb-3" />
              <p className="text-base font-medium">Error loading clients</p>
              <p className="text-sm">{error}</p>
            </div>
            <button
              onClick={handleRetry}
              className="mt-3 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Try Again
            </button>
          </div>
          ) : clients.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-base font-semibold text-gray-900 mb-2">No clients assigned</h3>
              <p className="text-sm text-gray-600">
                You don't have any clients assigned to you yet.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Client
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Application Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Assigned Date
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {clients.map((client) => (
                    <tr key={client.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                              <span className="text-sm font-medium text-primary-600">
                                {client.firstName?.charAt(0)}{client.lastName?.charAt(0)}
                              </span>
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {client.firstName} {client.lastName}
                            </div>
                            <div className="text-sm text-gray-500">{client.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          client.status === 'active' 
                            ? 'bg-green-100 text-green-800' 
                            : client.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {client.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {client.applicationType || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {client.assignedDate ? new Date(client.assignedDate).toLocaleDateString() : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeamMemberDashboardContent;
