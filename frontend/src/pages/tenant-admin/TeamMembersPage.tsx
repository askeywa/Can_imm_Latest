import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  UserGroupIcon, 
  PlusIcon, 
  MagnifyingGlassIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuthStore } from '../../stores/auth-store';
import { TenantAdminService, TeamMemberData, ClientData, UpdateTeamMemberInput } from '../../services/tenant-admin.service';
import { useToast } from '../../contexts/ToastContext';
import EditTeamMemberModal from '../../components/modals/EditTeamMemberModal';
import CreateTeamMemberModal from '../../components/modals/CreateTeamMemberModal';

const TeamMembersPage: React.FC = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();
  
  // State
  const [teamMembers, setTeamMembers] = useState<TeamMemberData[]>([]);
  const [clients, setClients] = useState<ClientData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTeamMember, setEditingTeamMember] = useState<TeamMemberData | null>(null);
  const [isUpdatingTeamMember, setIsUpdatingTeamMember] = useState(false);
  
  // Search and filter states
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [filterWorkload, setFilterWorkload] = useState<'all' | 'light' | 'normal' | 'heavy'>('all');

  // Load team members
  const loadTeamMembers = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await TenantAdminService.getTeamMembers();
      
      if (response.success && response.data) {
        setTeamMembers(response.data.teamMembers);
      } else {
        throw new Error(response.error?.message || 'Failed to load team members');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load team members';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load clients for assignment data
  const loadClients = useCallback(async () => {
    try {
      const response = await TenantAdminService.getClients();
      
      if (response.success && response.data) {
        setClients(response.data.clients);
      }
    } catch (err) {
      // Silently fail for clients - not critical for team members page
    }
  }, []);

  // Load data on mount
  useEffect(() => {
    const loadData = async () => {
      await Promise.all([loadTeamMembers(), loadClients()]);
    };
    loadData();
  }, [loadTeamMembers, loadClients]);

  // Filter and search team members
  const filteredAndSortedMembers = useMemo(() => {
    let filtered = teamMembers.filter(member => {
      // Search filter
      const matchesSearch = !searchQuery || 
        member.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.role.toLowerCase().includes(searchQuery.toLowerCase());

      // Status filter
      const matchesStatus = filterStatus === 'all' || (member.isActive ? 'active' : 'inactive') === filterStatus;

      // Workload filter (mock data - in real app this would come from API)
      const mockWorkload = 'normal'; // This would be calculated based on assigned clients
      const matchesWorkload = filterWorkload === 'all' || mockWorkload === filterWorkload;

      return matchesSearch && matchesStatus && matchesWorkload;
    });

    // Sort by name
    return filtered.sort((a, b) => {
      const nameA = `${a.firstName} ${a.lastName}`.toLowerCase();
      const nameB = `${b.firstName} ${b.lastName}`.toLowerCase();
      return nameA.localeCompare(nameB);
    });
  }, [teamMembers, searchQuery, filterStatus, filterWorkload]);

  // Handlers
  const handleCreateTeamMember = useCallback(() => {
    setShowCreateModal(true);
  }, []);

  const handleEditTeamMember = useCallback((member: TeamMemberData) => {
    setEditingTeamMember(member);
    setShowEditModal(true);
  }, []);

  const handleUpdateTeamMember = useCallback(async (memberId: string, data: UpdateTeamMemberInput) => {
    try {
      setIsUpdatingTeamMember(true);
      const response = await TenantAdminService.updateTeamMember(memberId, data);
      
      if (response.success) {
        showSuccess('Success', 'Team member updated successfully!');
        setShowEditModal(false);
        setEditingTeamMember(null);
        await loadTeamMembers();
      } else {
        throw new Error(response.error?.message || 'Failed to update team member');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update team member';
      showError('Error', errorMessage);
    } finally {
      setIsUpdatingTeamMember(false);
    }
  }, [loadTeamMembers, showSuccess, showError]);

  const handleDeleteTeamMember = useCallback(async (member: TeamMemberData) => {
    if (!window.confirm(`Are you sure you want to delete ${member.firstName} ${member.lastName}?`)) {
      return;
    }

    try {
      const response = await TenantAdminService.deleteTeamMember(member.id);
      
      if (response.success) {
        showSuccess('Success', 'Team member deleted successfully!');
        await loadTeamMembers();
      } else {
        throw new Error(response.error?.message || 'Failed to delete team member');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete team member';
      showError('Error', errorMessage);
    }
  }, [loadTeamMembers, showSuccess, showError]);

  const handleViewTeamMemberDetails = useCallback((member: TeamMemberData) => {
    navigate('/tenant-admin/view', {
      state: {
        userId: member.id,
        userType: 'team_member',
        userName: `${member.firstName} ${member.lastName}`,
        userEmail: member.email,
        userRole: member.role,
        userStatus: member.isActive ? 'active' : 'inactive'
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
              <UserGroupIcon className="mx-auto h-12 w-12" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Team Members</h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={loadTeamMembers}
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
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">Team Members Management</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Manage your team members and their permissions</p>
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
                placeholder="Search team members..."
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
              onChange={(e) => setFilterStatus(e.target.value as 'all' | 'active' | 'inactive')}
              className="rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
            >
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* Workload Filter */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Workload:</span>
            <select
              value={filterWorkload}
              onChange={(e) => setFilterWorkload(e.target.value as 'all' | 'light' | 'normal' | 'heavy')}
              className="rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
            >
              <option value="all">All</option>
              <option value="light">Light</option>
              <option value="normal">Normal</option>
              <option value="heavy">Heavy</option>
            </select>
          </div>

          {/* Add Team Member Button */}
          <button
            onClick={handleCreateTeamMember}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <PlusIcon className="h-4 w-4" />
            Add Team Member
          </button>
        </div>

        {/* Team Members Table */}
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-6">
            {isLoading ? (
              <div className="text-center py-8 text-gray-500">Loading team members...</div>
            ) : filteredAndSortedMembers.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {searchQuery || filterStatus !== 'all' || filterWorkload !== 'all'
                  ? 'No team members found matching your criteria' 
                  : 'No team members found'}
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
                        Role
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Workload
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredAndSortedMembers.map((member) => (
                      <tr key={member.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {member.firstName} {member.lastName}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {member.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {member.role.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                            normal
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            member.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {member.isActive ? 'active' : 'inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleViewTeamMemberDetails(member)}
                              className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-300"
                              title="View team member details"
                            >
                              <EyeIcon className="h-4 w-4" />
                              View Details
                            </button>
                            <button
                              onClick={() => handleEditTeamMember(member)}
                              className="inline-flex items-center gap-1 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
                              title="Edit team member"
                            >
                              <PencilIcon className="h-4 w-4" />
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteTeamMember(member)}
                              className="inline-flex items-center gap-1 text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                              title="Delete team member"
                            >
                              <TrashIcon className="h-4 w-4" />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Modals */}
        {showCreateModal && (
          <CreateTeamMemberModal
            isOpen={showCreateModal}
            onClose={() => setShowCreateModal(false)}
            onSuccess={() => {
              setShowCreateModal(false);
              loadTeamMembers();
            }}
          />
        )}

        {showEditModal && editingTeamMember && (
          <EditTeamMemberModal
            isOpen={showEditModal}
            onClose={() => {
              setShowEditModal(false);
              setEditingTeamMember(null);
            }}
            onSuccess={async (data) => {
              await handleUpdateTeamMember(editingTeamMember.id, data);
            }}
            teamMember={editingTeamMember}
            availableClients={clients}
            isUpdating={isUpdatingTeamMember}
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default TeamMembersPage;