/**
 * Bulk Assignment Modal Component
 * Allows Tenant Admin to assign multiple clients to team members efficiently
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

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  XMarkIcon,
  UserGroupIcon,
  MagnifyingGlassIcon,
  CheckIcon,
  ArrowPathIcon,
  UsersIcon
} from '@heroicons/react/24/outline';
import { TeamMemberData, ClientData } from '../../services/tenant-admin.service';
import { useToast } from '../../contexts/ToastContext';
import DOMPurify from 'dompurify';

interface BulkAssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (assignments: BulkAssignment[]) => Promise<void>;
  unassignedClients: ClientData[];
  teamMembers: TeamMemberData[];
  isUpdating: boolean;
}

interface BulkAssignment {
  clientId: string;
  teamMemberId: string;
}

interface AssignmentGroup {
  teamMemberId: string;
  teamMemberName: string;
  clientIds: string[];
}

const BulkAssignmentModal: React.FC<BulkAssignmentModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  unassignedClients,
  teamMembers,
  isUpdating
}) => {
  const { showSuccess, showError } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClients, setSelectedClients] = useState<Set<string>>(new Set());
  const [assignmentGroups, setAssignmentGroups] = useState<AssignmentGroup[]>([]);
  const [assignmentMode, setAssignmentMode] = useState<'manual' | 'auto'>('manual');
  const [selectAll, setSelectAll] = useState(false);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  // Filter clients based on search query
  const filteredClients = useMemo(() => {
    if (!searchQuery.trim()) {
      return unassignedClients;
    }

    const query = DOMPurify.sanitize(searchQuery.toLowerCase().trim());
    return unassignedClients.filter(client => {
      const fullName = `${client.firstName} ${client.lastName}`.toLowerCase();
      const email = client.email.toLowerCase();
      return fullName.includes(query) || email.includes(query);
    });
  }, [unassignedClients, searchQuery]);

  // Update selectAll checkbox state based on filtered clients
  useEffect(() => {
    if (filteredClients.length === 0) {
      setSelectAll(false);
      return;
    }
    
    const allFilteredSelected = filteredClients.every(client => 
      selectedClients.has(client.id)
    );
    setSelectAll(allFilteredSelected);
  }, [filteredClients, selectedClients]);

  // Initialize assignment groups when team members change
  useEffect(() => {
    if (teamMembers.length > 0) {
      const activeTeamMembers = teamMembers.filter(member => member.isActive);
      setAssignmentGroups(
        activeTeamMembers.map(member => ({
          teamMemberId: member.id,
          teamMemberName: `${member.firstName} ${member.lastName}`,
          clientIds: []
        }))
      );
    }
  }, [teamMembers]);

  // Auto-assignment logic
  const handleAutoAssignment = useCallback(() => {
    if (selectedClients.size === 0) {
      showError('Error', 'Please select clients to assign');
      return;
    }

    const selectedClientIds = Array.from(selectedClients);
    const activeTeamMembers = teamMembers.filter(member => member.isActive);
    
    if (activeTeamMembers.length === 0) {
      showError('Error', 'No active team members available for assignment');
      return;
    }

    // Distribute clients evenly among active team members
    const clientsPerMember = Math.ceil(selectedClientIds.length / activeTeamMembers.length);
    const newAssignmentGroups: AssignmentGroup[] = [];

    activeTeamMembers.forEach((member, index) => {
      const startIndex = index * clientsPerMember;
      const endIndex = Math.min(startIndex + clientsPerMember, selectedClientIds.length);
      const assignedClientIds = selectedClientIds.slice(startIndex, endIndex);

      newAssignmentGroups.push({
        teamMemberId: member.id,
        teamMemberName: `${member.firstName} ${member.lastName}`,
        clientIds: assignedClientIds
      });
    });

    setAssignmentGroups(newAssignmentGroups);
    showSuccess('Success', 'Clients automatically distributed among team members');
  }, [selectedClients, teamMembers, showSuccess, showError]);

  // Manual assignment handlers
  const handleClientToggle = useCallback((clientId: string) => {
    setSelectedClients(prev => {
      const newSet = new Set(prev);
      if (newSet.has(clientId)) {
        newSet.delete(clientId);
      } else {
        newSet.add(clientId);
      }
      return newSet;
    });
  }, []);

  const handleSelectAllToggle = useCallback(() => {
    if (selectAll) {
      // Deselect all filtered clients
      setSelectedClients(prev => {
        const newSet = new Set(prev);
        filteredClients.forEach(client => newSet.delete(client.id));
        return newSet;
      });
    } else {
      // Select all filtered clients
      setSelectedClients(prev => {
        const newSet = new Set(prev);
        filteredClients.forEach(client => newSet.add(client.id));
        return newSet;
      });
    }
  }, [selectAll, filteredClients]);

  const handleTeamMemberAssignment = useCallback((teamMemberId: string, clientId: string, assigned: boolean) => {
    setAssignmentGroups(prev => prev.map(group => {
      if (group.teamMemberId === teamMemberId) {
        const newClientIds = assigned 
          ? [...group.clientIds, clientId]
          : group.clientIds.filter(id => id !== clientId);
        return { ...group, clientIds: newClientIds };
      }
      return group;
    }));
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (selectedClients.size === 0) {
      showError('Error', 'Please select at least one client to assign');
      return;
    }

    // Collect all assignments
    const assignments: BulkAssignment[] = [];
    assignmentGroups.forEach(group => {
      group.clientIds.forEach(clientId => {
        assignments.push({
          clientId,
          teamMemberId: group.teamMemberId
        });
      });
    });

    if (assignments.length === 0) {
      showError('Error', 'Please assign clients to team members');
      return;
    }

    // Check if all selected clients are assigned
    const assignedClientIds = new Set(assignments.map(a => a.clientId));
    const unassignedSelectedClients = Array.from(selectedClients).filter(id => !assignedClientIds.has(id));
    
    if (unassignedSelectedClients.length > 0) {
      const confirmed = window.confirm(
        `${unassignedSelectedClients.length} selected client(s) are not assigned to any team member. Do you want to proceed?`
      );
      if (!confirmed) return;
    }

    try {
      await onSuccess(assignments);
    } catch (error) {
      // Error handling is done in the parent component
    }
  }, [selectedClients, assignmentGroups, onSuccess, showError]);

  const handleClose = useCallback(() => {
    if (!isUpdating) {
      setSelectedClients(new Set());
      setAssignmentGroups([]);
      setSearchQuery('');
      setAssignmentMode('manual');
      onClose();
    }
  }, [isUpdating, onClose]);

  // Escape key handler and focus management
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isUpdating) {
        handleClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      setTimeout(() => firstFieldRef.current?.focus(), 100);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, isUpdating, handleClose]);

  // Body scroll lock
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-6xl w-full mx-4 max-h-[90vh] overflow-hidden transform transition-all duration-300 ease-in-out animate-in zoom-in-95 slide-in-from-bottom-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0 w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
              <UserGroupIcon className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">Bulk Client Assignment</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Assign {selectedClients.size} selected client{selectedClients.size !== 1 ? 's' : ''} to team members
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            disabled={isUpdating}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-150px)]">
          {/* Assignment Mode Selection */}
          <div className="mb-6">
            <div className="flex items-center gap-4">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Assignment Mode:</label>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    value="manual"
                    checked={assignmentMode === 'manual'}
                    onChange={(e) => setAssignmentMode(e.target.value as 'manual' | 'auto')}
                    className="w-4 h-4 text-purple-600"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Manual Assignment</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    value="auto"
                    checked={assignmentMode === 'auto'}
                    onChange={(e) => setAssignmentMode(e.target.value as 'manual' | 'auto')}
                    className="w-4 h-4 text-purple-600"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Auto Distribution</span>
                </label>
              </div>
            </div>
          </div>

          {assignmentMode === 'auto' ? (
            /* Auto Assignment Mode */
            <div className="space-y-6">
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <ArrowPathIcon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  <h4 className="font-medium text-blue-800 dark:text-blue-200">Auto Distribution</h4>
                </div>
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  Selected clients will be automatically distributed evenly among active team members.
                </p>
                <button
                  onClick={handleAutoAssignment}
                  disabled={selectedClients.size === 0}
                  className="mt-3 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  Distribute {selectedClients.size} Client{selectedClients.size !== 1 ? 's' : ''}
                </button>
              </div>

              {/* Assignment Preview */}
              {assignmentGroups.some(group => group.clientIds.length > 0) && (
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900 dark:text-white">Assignment Preview</h4>
                  {assignmentGroups
                    .filter(group => group.clientIds.length > 0)
                    .map(group => (
                      <div key={group.teamMemberId} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h5 className="font-medium text-gray-900 dark:text-white">{group.teamMemberName}</h5>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {group.clientIds.length} client{group.clientIds.length !== 1 ? 's' : ''} assigned
                            </p>
                          </div>
                          <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                            {group.clientIds.length} assigned
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          ) : (
            /* Manual Assignment Mode */
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Client Selection */}
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900 dark:text-white">Select Clients</h4>
                
                {/* Search */}
                <div className="relative">
                  <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    ref={firstFieldRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search clients..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  />
                </div>

                {/* Select All */}
                {filteredClients.length > 0 && (
                  <div className="flex items-center gap-3 px-3 py-2 bg-gray-50 dark:bg-gray-900 rounded-lg">
                    <input
                      type="checkbox"
                      checked={selectAll}
                      onChange={handleSelectAllToggle}
                      className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                    />
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Select all {filteredClients.length} client{filteredClients.length !== 1 ? 's' : ''}
                    </label>
                  </div>
                )}

                {/* Clients List */}
                <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden max-h-96 overflow-y-auto">
                  {filteredClients.length === 0 ? (
                    <div className="p-6 text-center">
                      <UsersIcon className="w-8 h-8 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                      <p className="text-gray-500 dark:text-gray-400 text-sm">
                        {searchQuery ? 'No clients found matching your search' : 'No unassigned clients available'}
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-200 dark:divide-gray-700">
                      {filteredClients.map((client) => (
                        <label
                          key={client.id}
                          className={`flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors ${
                            selectedClients.has(client.id) ? 'bg-purple-50 dark:bg-purple-900/20' : ''
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={selectedClients.has(client.id)}
                            onChange={() => handleClientToggle(client.id)}
                            className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                {DOMPurify.sanitize(client.firstName)} {DOMPurify.sanitize(client.lastName)}
                              </p>
                              {selectedClients.has(client.id) && (
                                <CheckIcon className="w-4 h-4 text-purple-600 dark:text-purple-400 flex-shrink-0" />
                              )}
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                              {DOMPurify.sanitize(client.email)}
                            </p>
                          </div>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Team Member Assignment */}
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900 dark:text-white">Assign to Team Members</h4>
                
                {assignmentGroups.map((group) => (
                  <div key={group.teamMemberId} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h5 className="font-medium text-gray-900 dark:text-white">{group.teamMemberName}</h5>
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                        {group.clientIds.length} assigned
                      </span>
                    </div>
                    
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {Array.from(selectedClients).map((clientId) => {
                        const client = unassignedClients.find(c => c.id === clientId);
                        if (!client) return null;
                        
                        const isAssigned = group.clientIds.includes(clientId);
                        
                        return (
                          <label
                            key={clientId}
                            className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-colors ${
                              isAssigned ? 'bg-green-50 dark:bg-green-900/20' : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isAssigned}
                              onChange={(e) => handleTeamMemberAssignment(group.teamMemberId, clientId, e.target.checked)}
                              className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                {DOMPurify.sanitize(client.firstName)} {DOMPurify.sanitize(client.lastName)}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                {DOMPurify.sanitize(client.email)}
                              </p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
          <button
            type="button"
            onClick={handleClose}
            disabled={isUpdating}
            className="px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 focus:ring-4 focus:ring-gray-200 dark:focus:ring-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            disabled={isUpdating || selectedClients.size === 0}
            className="px-5 py-2.5 text-sm font-medium text-white bg-purple-600 border border-transparent rounded-lg hover:bg-purple-700 focus:ring-4 focus:ring-purple-200 dark:focus:ring-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUpdating ? 'Assigning...' : `Assign ${selectedClients.size} Client${selectedClients.size !== 1 ? 's' : ''}`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BulkAssignmentModal;
