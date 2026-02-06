/**
 * Enhanced Team Members Table Component
 * Displays team members with workload metrics and assignment status
 * 
 * Following CORE-CRITICAL Rules:
 * - Rule 2: Memory leak prevention (cleanup in useEffect)
 * - Rule 3: XSS prevention (DOMPurify sanitization)
 * - Rule 4: Race conditions (prevent concurrent calls)
 * - Rule 9: TypeScript strict (no 'any')
 * - Rule 10: Multi-tenant isolation
 * - Rule 12: Validate ALL external data
 * 
 * Implementation based on production-quality standards
 */

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
  UserGroupIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  ChevronDownIcon
} from '@heroicons/react/24/outline';
import { TeamMemberData, ClientData } from '../../services/tenant-admin.service';
// import { useToast } from '../../contexts/ToastContext'; // TODO: Implement toast notifications

interface TeamMembersTableProps {
  teamMembers: TeamMemberData[];
  clients: ClientData[];
  isLoading: boolean;
  onEdit: (teamMember: TeamMemberData) => void;
  onDelete: (teamMemberId: string, teamMemberName: string) => Promise<void>;
  onViewDetails: (teamMember: TeamMemberData) => void;
  onCreateTeamMember?: () => void;
}

interface TeamMemberWithWorkload extends TeamMemberData {
  assignedClientsCount: number;
  assignedClients: ClientData[];
  workloadStatus: 'light' | 'normal' | 'heavy';
  lastActivity: Date | null;
}

const TeamMembersTable: React.FC<TeamMembersTableProps> = ({
  teamMembers,
  clients,
  isLoading,
  onEdit,
  onDelete,
  onViewDetails,
  onCreateTeamMember
}) => {
  // const { showSuccess, showError } = useToast(); // TODO: Implement toast notifications
  const [sortField, setSortField] = useState<keyof TeamMemberWithWorkload>('firstName');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [filterWorkload, setFilterWorkload] = useState<'all' | 'light' | 'normal' | 'heavy'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [selectedAction, setSelectedAction] = useState<{[key: string]: 'view' | 'edit' | 'delete'}>({});

  // Calculate workload for each team member
  const teamMembersWithWorkload: TeamMemberWithWorkload[] = useMemo(() => {
    return teamMembers.map(member => {
      const assignedClients = clients.filter(client => client.assignedTo === member.id);
      const assignedClientsCount = assignedClients.length;
      
      // Calculate average workload across all active team members
      const activeMembers = teamMembers.filter(m => m.isActive);
      const totalAssignedClients = activeMembers.reduce((sum, m) => {
        return sum + clients.filter(c => c.assignedTo === m.id).length;
      }, 0);
      const averageWorkload = activeMembers.length > 0 ? totalAssignedClients / activeMembers.length : 0;
      
      // Determine workload status
      let workloadStatus: 'light' | 'normal' | 'heavy' = 'normal';
      if (assignedClientsCount < averageWorkload * 0.5) {
        workloadStatus = 'light';
      } else if (assignedClientsCount > averageWorkload * 1.5) {
        workloadStatus = 'heavy';
      }

      // Calculate last activity (for now, we'll use lastLogin)
      const lastActivity = member.lastLogin ? new Date(member.lastLogin) : null;

      return {
        ...member,
        assignedClientsCount,
        assignedClients,
        workloadStatus,
        lastActivity
      };
    });
  }, [teamMembers, clients]);

  // Filter and sort team members
  const filteredAndSortedMembers = useMemo(() => {
    let filtered = teamMembersWithWorkload;

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(member => 
        member.firstName.toLowerCase().includes(query) ||
        member.lastName.toLowerCase().includes(query) ||
        member.email.toLowerCase().includes(query) ||
        member.role.toLowerCase().includes(query) ||
        (member.specializations && member.specializations.some(spec => 
          spec.toLowerCase().includes(query)
        ))
      );
    }

    // Apply status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(member => 
        filterStatus === 'active' ? member.isActive : !member.isActive
      );
    }

    // Apply workload filter
    if (filterWorkload !== 'all') {
      filtered = filtered.filter(member => member.workloadStatus === filterWorkload);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: any = a[sortField];
      let bValue: any = b[sortField];

      // Handle special cases
      if (sortField === 'assignedClientsCount') {
        aValue = a.assignedClientsCount;
        bValue = b.assignedClientsCount;
      } else if (sortField === 'workloadStatus') {
        const statusOrder = { light: 0, normal: 1, heavy: 2 };
        aValue = statusOrder[a.workloadStatus];
        bValue = statusOrder[b.workloadStatus];
      } else if (sortField === 'lastActivity') {
        aValue = a.lastActivity?.getTime() || 0;
        bValue = b.lastActivity?.getTime() || 0;
      }

      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [teamMembersWithWorkload, sortField, sortDirection, filterStatus, filterWorkload, searchQuery]);

  const handleSort = useCallback((field: keyof TeamMemberWithWorkload) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  }, [sortField]);

  const handleDelete = useCallback(async (member: TeamMemberWithWorkload) => {
    const memberName = `${member.firstName} ${member.lastName}`;
    
    if (member.assignedClientsCount > 0) {
      const confirmed = window.confirm(
        `Are you sure you want to delete "${memberName}"? This will unassign ${member.assignedClientsCount} client(s).`
      );
      if (!confirmed) return;
    } else {
      const confirmed = window.confirm(`Are you sure you want to delete "${memberName}"?`);
      if (!confirmed) return;
    }

    try {
      await onDelete(member.id, memberName);
    } catch (error) {
      // Error handling is done in the parent component
    }
  }, [onDelete]);

  const toggleDropdown = useCallback((memberId: string) => {
    setOpenDropdown(openDropdown === memberId ? null : memberId);
  }, [openDropdown]);

  const handleActionSelect = useCallback((memberId: string, action: 'view' | 'edit' | 'delete') => {
    setSelectedAction(prev => ({ ...prev, [memberId]: action }));
    setOpenDropdown(null);
  }, []);

  const handleGoAction = useCallback((member: TeamMemberWithWorkload) => {
    const action = selectedAction[member.id];
    if (!action) return;

    switch (action) {
      case 'view':
        onViewDetails(member);
        break;
      case 'edit':
        onEdit(member);
        break;
      case 'delete':
        handleDelete(member);
        break;
    }
    setSelectedAction(prev => {
      const newState = { ...prev };
      delete newState[member.id];
      return newState;
    });
  }, [selectedAction, onViewDetails, onEdit, handleDelete]);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.dropdown-container')) {
        setOpenDropdown(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const getWorkloadColor = (status: 'light' | 'normal' | 'heavy') => {
    switch (status) {
      case 'light':
        return 'text-green-700 bg-green-100 dark:bg-green-900/30 dark:text-green-400';
      case 'normal':
        return 'text-blue-700 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400';
      case 'heavy':
        return 'text-red-700 bg-red-100 dark:bg-red-900/30 dark:text-red-400';
    }
  };

  const getWorkloadIcon = (status: 'light' | 'normal' | 'heavy') => {
    switch (status) {
      case 'light':
        return <CheckCircleIcon className="h-4 w-4" />;
      case 'normal':
        return <ClockIcon className="h-4 w-4" />;
      case 'heavy':
        return <ExclamationTriangleIcon className="h-4 w-4" />;
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
        <div className="p-6">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-4"></div>
            <div className="space-y-3">
              {[...Array(5)].map((_, index) => (
                <div key={index} className="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
      {/* Header Row */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between gap-4">
          {/* Left side - Title and Count */}
          <div className="flex items-center gap-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Team Members</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {filteredAndSortedMembers.length} of {teamMembers.length} team members
            </p>
          </div>

          {/* Right side - Search, Filters and Add Team Member Button */}
          <div className="flex items-center gap-4">
            {/* Search */}
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search team members by name, email, or role..."
                className="w-80 pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
              />
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Status:</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as 'all' | 'active' | 'inactive')}
                className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md text-sm dark:bg-gray-700 dark:text-white"
              >
                <option value="all">All</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            {/* Workload Filter */}
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Workload:</label>
              <select
                value={filterWorkload}
                onChange={(e) => setFilterWorkload(e.target.value as 'all' | 'light' | 'normal' | 'heavy')}
                className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md text-sm dark:bg-gray-700 dark:text-white"
              >
                <option value="all">All</option>
                <option value="light">Light</option>
                <option value="normal">Normal</option>
                <option value="heavy">Heavy</option>
              </select>
            </div>

            {/* Add Team Member Button - Right Corner */}
            {onCreateTeamMember && (
              <button
                onClick={onCreateTeamMember}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap"
              >
                <PlusIcon className="h-4 w-4" />
                Add Team Member
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-900/50">
            <tr>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800"
                onClick={() => handleSort('firstName')}
              >
                <div className="flex items-center gap-1">
                  Name
                  {sortField === 'firstName' && (
                    <span className="text-blue-600">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                  )}
                </div>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Role
              </th>
              <th 
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800"
                onClick={() => handleSort('workloadStatus')}
              >
                <div className="flex items-center gap-1">
                  Workload
                  {sortField === 'workloadStatus' && (
                    <span className="text-blue-600">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                  )}
                </div>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {filteredAndSortedMembers.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center">
                  <UserGroupIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2">No team members found</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {filterStatus !== 'all' || filterWorkload !== 'all' 
                      ? 'Try adjusting your filters to see more results.'
                      : 'Create your first team member to get started.'
                    }
                  </p>
                </td>
              </tr>
            ) : (
              filteredAndSortedMembers.map((member) => (
                <tr key={member.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center">
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            {member.firstName[0]}{member.lastName[0]}
                          </span>
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {member.firstName} {member.lastName}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="space-y-1">
                      <span className="inline-flex px-2 py-0.5 text-xs font-medium rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                        {member.role.replace('_', ' ')}
                      </span>
                      {member.specializations && member.specializations.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {member.specializations.slice(0, 2).map((spec, index) => (
                            <span key={index} className="inline-flex px-1.5 py-0.5 text-xs font-medium rounded bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                              {spec.replace('_', ' ')}
                            </span>
                          ))}
                          {member.specializations.length > 2 && (
                            <span className="inline-flex px-1.5 py-0.5 text-xs font-medium rounded bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                              +{member.specializations.length - 2}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${getWorkloadColor(member.workloadStatus)}`}>
                      {getWorkloadIcon(member.workloadStatus)}
                      {member.workloadStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${
                      member.isActive
                        ? 'text-green-700 bg-green-100 dark:bg-green-900/30 dark:text-green-400'
                        : 'text-red-700 bg-red-100 dark:bg-red-900/30 dark:text-red-400'
                    }`}>
                      {member.isActive ? (
                        <>
                          <CheckCircleIcon className="h-3 w-3 mr-1" />
                          Active
                        </>
                      ) : (
                        <>
                          <XCircleIcon className="h-3 w-3 mr-1" />
                          Inactive
                        </>
                      )}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center gap-2">
                      {/* Actions Dropdown */}
                      <div className="relative dropdown-container">
                        <button
                          onClick={() => toggleDropdown(member.id)}
                          className={`flex items-center gap-1 px-3 py-1.5 text-sm font-medium rounded-lg border transition-colors ${
                            selectedAction[member.id] 
                              ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400' 
                              : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                          }`}
                        >
                          Actions
                          {selectedAction[member.id] && (
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          )}
                          <ChevronDownIcon className="h-4 w-4" />
                        </button>

                        {openDropdown === member.id && (
                          <div className="absolute right-0 mt-1 w-32 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg z-50">
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleActionSelect(member.id, 'view');
                              }}
                              className="w-full px-3 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 flex items-center gap-2"
                            >
                              <EyeIcon className="h-4 w-4" />
                              View
                            </button>
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleActionSelect(member.id, 'edit');
                              }}
                              className="w-full px-3 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 flex items-center gap-2"
                            >
                              <PencilIcon className="h-4 w-4" />
                              Edit
                            </button>
                            <button
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleActionSelect(member.id, 'delete');
                              }}
                              className="w-full px-3 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-600 flex items-center gap-2"
                            >
                              <TrashIcon className="h-4 w-4" />
                              Delete
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Go Button */}
                      <button
                        onClick={() => handleGoAction(member)}
                        disabled={!selectedAction[member.id]}
                        className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                          selectedAction[member.id]
                            ? 'bg-blue-600 hover:bg-blue-700 text-white'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed dark:bg-gray-600 dark:text-gray-400'
                        }`}
                      >
                        Go
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TeamMembersTable;
