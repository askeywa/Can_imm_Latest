import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  UsersIcon, 
  PlusIcon, 
  MagnifyingGlassIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuthStore } from '../../stores/auth-store';
import { TenantAdminService, ClientData, TeamMemberData } from '../../services/tenant-admin.service';
import { useToast } from '../../contexts/ToastContext';
import EditClientModal from '../../components/modals/EditClientModal';
import CreateClientModal from '../../components/modals/CreateClientModal';

const ClientsPage: React.FC = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();
  
  // State
  const [clients, setClients] = useState<ClientData[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMemberData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingClient, setEditingClient] = useState<ClientData | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  
  // Search and filter states
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive' | 'pending' | 'suspended'>('all');

  // Load clients
  const loadClients = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await TenantAdminService.getClients();
      
      if (response.success && response.data) {
        setClients(response.data.clients);
      } else {
        throw new Error(response.error?.message || 'Failed to load clients');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load clients';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load team members for assignment data
  const loadTeamMembers = useCallback(async () => {
    try {
      const response = await TenantAdminService.getTeamMembers();
      
      if (response.success && response.data) {
        setTeamMembers(response.data.teamMembers);
      }
    } catch (err) {
      // Silently fail for team members - not critical for clients page
    }
  }, []);

  // Load data on mount
  useEffect(() => {
    const loadData = async () => {
      await Promise.all([loadClients(), loadTeamMembers()]);
    };
    loadData();
  }, [loadClients, loadTeamMembers]);

  // Filter and search clients
  const filteredAndSortedClients = useMemo(() => {
    let filtered = clients.filter(client => {
      // Search filter
      const matchesSearch = !searchQuery || 
        client.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.email.toLowerCase().includes(searchQuery.toLowerCase());

      // Status filter
      const matchesStatus = filterStatus === 'all' || client.status === filterStatus;

      return matchesSearch && matchesStatus;
    });

    // Sort by name
    return filtered.sort((a, b) => {
      const nameA = `${a.firstName} ${a.lastName}`.toLowerCase();
      const nameB = `${b.firstName} ${b.lastName}`.toLowerCase();
      return nameA.localeCompare(nameB);
    });
  }, [clients, searchQuery, filterStatus]);

  // Handlers
  const handleCreateClient = useCallback(() => {
    setShowCreateModal(true);
  }, []);

  const handleEditClient = useCallback((client: ClientData) => {
    setEditingClient(client);
    setShowEditModal(true);
  }, []);

  const handleUpdateClient = useCallback(async (clientId: string, data: { status: 'active' | 'inactive' | 'pending' | 'suspended' }) => {
    try {
      setIsUpdating(true);
      const response = await TenantAdminService.updateClientStatus(clientId, data.status);
      
      if (response.success) {
        showSuccess('Success', 'Client updated successfully!');
        setShowEditModal(false);
        setEditingClient(null);
        await loadClients();
      } else {
        throw new Error(response.error?.message || 'Failed to update client');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update client';
      showError('Error', errorMessage);
    } finally {
      setIsUpdating(false);
    }
  }, [loadClients, showSuccess, showError]);

  const handleDeleteClient = useCallback(async (client: ClientData) => {
    if (!window.confirm(`Are you sure you want to delete ${client.firstName} ${client.lastName}?`)) {
      return;
    }

    try {
      const response = await TenantAdminService.deleteClient(client.id);
      
      if (response.success) {
        showSuccess('Success', 'Client deleted successfully!');
        await loadClients();
      } else {
        throw new Error(response.error?.message || 'Failed to delete client');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete client';
      showError('Error', errorMessage);
    }
  }, [loadClients, showSuccess, showError]);

  const handleViewClientDetails = useCallback((client: ClientData) => {
    navigate('/tenant-admin/view', {
      state: {
        userId: client.id,
        userType: 'client',
        userName: `${client.firstName} ${client.lastName}`,
        userEmail: client.email,
        userStatus: client.status
      },
    });
  }, [navigate]);

  if (error) {
    return (
      <DashboardLayout
        userType="tenant_admin"
        userName={user?.firstName || 'Tenant Admin'}
        tenantName={user?.tenantName}
      >
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6">
          <div className="text-center py-12">
            <div className="text-red-600 mb-4">
              <UsersIcon className="mx-auto h-12 w-12" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Clients</h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={loadClients}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      userType="tenant_admin"
      userName={user?.firstName || 'Tenant Admin'}
      tenantName={user?.tenantName}
    >
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">Clients Management</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Manage your clients and their immigration applications</p>
          </div>
        </div>

        {/* Search and Filter Controls */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          {/* Search Input */}
          <div className="flex-1">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MagnifyingGlassIcon className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search clients..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Status:</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as 'all' | 'active' | 'inactive' | 'pending' | 'suspended')}
              className="rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
            >
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="pending">Pending</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>

          {/* Add Client Button */}
          <button
            onClick={handleCreateClient}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <PlusIcon className="h-4 w-4" />
            Add Client
          </button>
        </div>

        {/* Clients Table */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-6">
            {isLoading ? (
              <div className="text-center py-8 text-gray-500">Loading clients...</div>
            ) : filteredAndSortedClients.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {searchQuery || filterStatus !== 'all'
                  ? 'No clients found matching your criteria' 
                  : 'No clients found'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Assigned To
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Profile Progress
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        CRS Score
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredAndSortedClients.map((client) => {
                      // Find assigned team member
                      const assignedTeamMember = teamMembers.find(member => member.id === client.assignedTo);
                      
                      // Mock data for profile progress and CRS score
                      const profileProgress = Math.floor(Math.random() * 41) + 60; // 60-100%
                      const crsScore = Math.floor(Math.random() * 201) + 300; // 300-500
                      
                      return (
                        <tr key={client.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {client.firstName} {client.lastName}
                            </div>
                            <div className="text-xs text-gray-500">
                              {assignedTeamMember ? `${assignedTeamMember.firstName} ${assignedTeamMember.lastName}` : 'Unassigned'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {client.email}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {assignedTeamMember ? `${assignedTeamMember.firstName} ${assignedTeamMember.lastName}` : 'Unassigned'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              client.status === 'active' ? 'bg-green-100 text-green-800' :
                              client.status === 'inactive' ? 'bg-red-100 text-red-800' :
                              client.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {client.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                                <div 
                                  className="bg-blue-600 h-2 rounded-full" 
                                  style={{ width: `${profileProgress}%` }}
                                ></div>
                              </div>
                              <span className="text-sm text-gray-600">{profileProgress}%</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {crsScore}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleViewClientDetails(client)}
                                className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-300"
                                title="View client details"
                              >
                                <EyeIcon className="h-4 w-4" />
                                View Details
                              </button>
                              <button
                                onClick={() => handleEditClient(client)}
                                className="inline-flex items-center gap-1 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
                                title="Edit client"
                              >
                                <PencilIcon className="h-4 w-4" />
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteClient(client)}
                                className="inline-flex items-center gap-1 text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                                title="Delete client"
                              >
                                <TrashIcon className="h-4 w-4" />
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Modals */}
        {showCreateModal && (
          <CreateClientModal
            isOpen={showCreateModal}
            onClose={() => setShowCreateModal(false)}
            onSuccess={() => {
              setShowCreateModal(false);
              loadClients();
            }}
          />
        )}

        {showEditModal && editingClient && (
          <EditClientModal
            isOpen={showEditModal}
            onClose={() => {
              setShowEditModal(false);
              setEditingClient(null);
            }}
            onSave={(clientId, updates) => handleUpdateClient(clientId, updates)}
            client={editingClient}
            isUpdating={isUpdating}
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default ClientsPage;