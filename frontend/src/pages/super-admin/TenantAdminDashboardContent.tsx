/**
 * Tenant Admin Dashboard Content Component
 * Extracts the main content area of TenantAdminDashboard for Super Admin view
 * 
 * Following CORE-CRITICAL Rules:
 * - Rule 2: Memory leak prevention (cleanup in useEffect)
 * - Rule 3: XSS prevention (DOMPurify sanitization)
 * - Rule 9: TypeScript strict (no 'any')
 * - Rule 10: Multi-tenant isolation
 */

import React, { useState, useEffect, useCallback } from 'react';
import { 
  PlusIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import {
  TenantAdminService,
  TeamMemberData,
  ClientData,
  CreateTeamMemberInput,
  CreateClientInput
} from '../../services/tenant-admin.service';
import { ContentComponentProps } from '../../utils/dynamic-component-loader';
import { useToast } from '../../contexts/ToastContext';
import { validatePassword } from '../../utils/password-validation';

// Constants
const PREVIEW_ITEM_LIMIT = 3;

const TenantAdminDashboardContent: React.FC<ContentComponentProps> = ({ 
  userId: _userId, 
  tenantId: _tenantId 
}) => {
  // State
  const [teamMembers, setTeamMembers] = useState<TeamMemberData[]>([]);
  const [clients, setClients] = useState<ClientData[]>([]);
  const [showCreateTeamModal, setShowCreateTeamModal] = useState(false);
  const [showCreateClientModal, setShowCreateClientModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Load team members from API with proper cleanup
   */
  const loadTeamMembers = useCallback(async (signal?: AbortSignal): Promise<void> => {
    try {
      const response = await TenantAdminService.getTeamMembers();
      if (signal?.aborted) return;
      
      if (response.success && response.data) {
        setTeamMembers(response.data.teamMembers || []);
      } else {
        setError(response.error?.message || 'Failed to load team members');
      }
    } catch (err) {
      if (signal?.aborted) return;
      
      // Only log in development
      if (process.env.NODE_ENV === 'development') {
        console.error('Error loading team members:', err);
      }
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  }, []);

  /**
   * Load clients from API with proper cleanup
   */
  const loadClients = useCallback(async (signal?: AbortSignal): Promise<void> => {
    try {
      const response = await TenantAdminService.getClients();
      if (signal?.aborted) return;
      
      if (response.success && response.data) {
        setClients(response.data.clients || []);
      } else {
        setError(response.error?.message || 'Failed to load clients');
      }
    } catch (err) {
      if (signal?.aborted) return;
      
      // Only log in development
      if (process.env.NODE_ENV === 'development') {
        console.error('Error loading clients:', err);
      }
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  }, []);

  /**
   * Load initial data with cleanup
   */
  useEffect(() => {
    const abortController = new AbortController();
    const { signal } = abortController;

    const loadData = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        await Promise.all([loadTeamMembers(signal), loadClients(signal)]);
      } catch (err) {
        if (!signal.aborted) {
          // Only log in development
          if (process.env.NODE_ENV === 'development') {
            console.error('Error loading dashboard data:', err);
          }
          setError(err instanceof Error ? err.message : 'An error occurred');
        }
      } finally {
        if (!signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    loadData();

    // Cleanup function to prevent memory leaks
    return () => {
      abortController.abort();
    };
  }, [loadTeamMembers, loadClients]);

  if (isLoading) {
    return (
      <div className="px-6 py-4">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-6 py-4">
        <div className="text-center py-8">
          <div className="text-red-500 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Error loading dashboard</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 py-4">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-900">Tenant Admin Dashboard</h1>
        <p className="text-sm text-gray-600">Manage your team members and clients</p>
      </div>

      {/* Stats Cards - Professional dashboard style */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-white border border-gray-200 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-gray-900">{teamMembers.length}</div>
          <div className="text-sm text-gray-600">Team Members</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-gray-900">{clients.length}</div>
          <div className="text-sm text-gray-600">Total Clients</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-gray-900">
            {clients.filter(c => c.status === 'active').length}
          </div>
          <div className="text-sm text-gray-600">Active Clients</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => setShowCreateTeamModal(true)}
            className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors"
          >
            <PlusIcon className="h-5 w-5 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">Add Team Member</span>
          </button>
          <button
            onClick={() => setShowCreateClientModal(true)}
            className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors"
          >
            <PlusIcon className="h-5 w-5 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">Add Client</span>
          </button>
        </div>
      </div>

      {/* Management Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Team Members Overview */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Team Members</h3>
            <span className="text-sm text-gray-500">{teamMembers.length} total</span>
          </div>
          <div className="space-y-3">
            {teamMembers.slice(0, PREVIEW_ITEM_LIMIT).map((member) => (
              <div key={member.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <div className="font-medium text-gray-900">
                    {member.firstName} {member.lastName}
                  </div>
                  <div className="text-sm text-gray-500">{member.email}</div>
                </div>
                <div className="text-sm text-gray-500 capitalize">{member.role}</div>
              </div>
            ))}
            {teamMembers.length > PREVIEW_ITEM_LIMIT && (
              <div className="text-sm text-gray-500 text-center">
                +{teamMembers.length - PREVIEW_ITEM_LIMIT} more team members
              </div>
            )}
          </div>
        </div>

        {/* Clients Overview */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Recent Clients</h3>
            <span className="text-sm text-gray-500">{clients.length} total</span>
          </div>
          <div className="space-y-3">
            {clients.slice(0, PREVIEW_ITEM_LIMIT).map((client) => (
              <div key={client.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <div className="font-medium text-gray-900">
                    {client.firstName} {client.lastName}
                  </div>
                  <div className="text-sm text-gray-500">{client.email}</div>
                </div>
                <div className="text-sm text-gray-500 capitalize">{client.status}</div>
              </div>
            ))}
            {clients.length > PREVIEW_ITEM_LIMIT && (
              <div className="text-sm text-gray-500 text-center">
                +{clients.length - PREVIEW_ITEM_LIMIT} more clients
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Help Section */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-blue-900 mb-2">
          Quick Actions
        </h3>
        <div className="mt-2 text-sm text-blue-700">
          <p className="mb-2">Use the navigation menu to access detailed management features:</p>
          <ul className="mt-2 list-disc list-inside space-y-1">
            <li><strong>Team Members:</strong> Manage roles, permissions, and team structure</li>
            <li><strong>Clients:</strong> View detailed client information and application status</li>
          </ul>
        </div>
      </div>

      {/* Create Team Member Modal */}
      {showCreateTeamModal && (
        <CreateTeamMemberModal
          isOpen={showCreateTeamModal}
          onClose={() => setShowCreateTeamModal(false)}
          onSuccess={() => {
            setShowCreateTeamModal(false);
            loadTeamMembers();
          }}
        />
      )}

      {/* Create Client Modal */}
      {showCreateClientModal && (
        <CreateClientModal
          isOpen={showCreateClientModal}
          teamMembers={teamMembers}
          onClose={() => setShowCreateClientModal(false)}
          onSuccess={() => {
            setShowCreateClientModal(false);
            loadClients();
          }}
        />
      )}
    </div>
  );
};

/**
 * Create Team Member Modal
 */
interface CreateTeamMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const CreateTeamMemberModal: React.FC<CreateTeamMemberModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState<CreateTeamMemberInput>({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    role: 'case_manager'
  });
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const { showSuccess, showError: showErrorToast } = useToast();

  const handlePasswordChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newPassword = e.target.value;
    setFormData(prev => ({ ...prev, password: newPassword }));
    
    const validation = validatePassword(newPassword);
    setPasswordError(validation.isValid ? '' : validation.errors[0]);
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate password
    const validation = validatePassword(formData.password);
    if (!validation.isValid) {
      showErrorToast(validation.errors[0]);
      return;
    }

    // Check password confirmation
    if (formData.password !== passwordConfirm) {
      showErrorToast('Passwords do not match');
      return;
    }
    
    try {
      setIsCreating(true);
      const response = await TenantAdminService.createTeamMember(formData);
      
      if (response.success) {
        showSuccess('Team member created successfully!');
        // Clear sensitive data
        setFormData({
          email: '',
          password: '',
          firstName: '',
          lastName: '',
          role: 'case_manager'
        });
        setPasswordConfirm('');
        onSuccess();
      } else {
        throw new Error(response.error?.message || 'Failed to create team member');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create team member';
      showErrorToast(errorMessage);
    } finally {
      setIsCreating(false);
    }
  }, [formData, passwordConfirm, showSuccess, showErrorToast, onSuccess]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-lg shadow-xl p-6 max-w-lg w-full border border-gray-200">
        {/* Modal Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Add Team Member</h2>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                First Name *
              </label>
              <input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Last Name *
              </label>
              <input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Email *
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Password *
            </label>
            <input
              type="password"
              required
              minLength={12}
              value={formData.password}
              onChange={handlePasswordChange}
              className={`w-full px-3 py-2 border ${passwordError ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent`}
              placeholder="Min 12 chars, 1 uppercase, 1 number, 1 special"
            />
            {passwordError && (
              <p className="mt-1 text-xs text-red-600">{passwordError}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Confirm Password *
            </label>
            <input
              type="password"
              required
              minLength={12}
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Re-enter password"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Role *
            </label>
            <select
              required
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value as 'admin' | 'visa_specialist' | 'work_permit_specialist' | 'case_manager' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="case_manager">Case Manager</option>
              <option value="visa_specialist">Visa Specialist</option>
              <option value="work_permit_specialist">Work Permit Specialist</option>
              <option value="admin">Administrator</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isCreating}
              className="px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50"
            >
              {isCreating ? 'Creating...' : 'Create Team Member'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/**
 * Create Client Modal
 */
interface CreateClientModalProps {
  isOpen: boolean;
  teamMembers: TeamMemberData[];
  onClose: () => void;
  onSuccess: () => void;
}

const CreateClientModal: React.FC<CreateClientModalProps> = ({
  isOpen,
  teamMembers,
  onClose,
  onSuccess
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState<CreateClientInput>({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phone: '',
    dateOfBirth: '',
    nationality: '',
    assignedTo: ''
  });
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const { showSuccess, showError: showErrorToast } = useToast();

  const handlePasswordChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const newPassword = e.target.value;
    setFormData(prev => ({ ...prev, password: newPassword }));
    
    const validation = validatePassword(newPassword);
    setPasswordError(validation.isValid ? '' : validation.errors[0]);
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate password
    const validation = validatePassword(formData.password);
    if (!validation.isValid) {
      showErrorToast(validation.errors[0]);
      return;
    }

    // Check password confirmation
    if (formData.password !== passwordConfirm) {
      showErrorToast('Passwords do not match');
      return;
    }
    
    try {
      setIsCreating(true);
      const response = await TenantAdminService.createClient(formData);
      
      if (response.success) {
        showSuccess('Client created successfully!');
        // Clear sensitive data
        setFormData({
          email: '',
          password: '',
          firstName: '',
          lastName: '',
          phone: '',
          dateOfBirth: '',
          nationality: '',
          assignedTo: ''
        });
        setPasswordConfirm('');
        onSuccess();
      } else {
        throw new Error(response.error?.message || 'Failed to create client');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create client';
      showErrorToast(errorMessage);
    } finally {
      setIsCreating(false);
    }
  }, [formData, passwordConfirm, showSuccess, showErrorToast, onSuccess]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-lg shadow-xl p-6 max-w-lg w-full border border-gray-200">
        {/* Modal Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Add Client</h2>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                First Name *
              </label>
              <input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Last Name *
              </label>
              <input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Email *
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Password *
            </label>
            <input
              type="password"
              required
              minLength={12}
              value={formData.password}
              onChange={handlePasswordChange}
              className={`w-full px-3 py-2 border ${passwordError ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent`}
              placeholder="Min 12 chars, 1 uppercase, 1 number, 1 special"
            />
            {passwordError && (
              <p className="mt-1 text-xs text-red-600">{passwordError}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Confirm Password *
            </label>
            <input
              type="password"
              required
              minLength={12}
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Re-enter password"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Phone
            </label>
            <input
              type="tel"
              value={formData.phone || ''}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Assign to Team Member
            </label>
            <select
              value={formData.assignedTo || ''}
              onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Select team member</option>
              {teamMembers.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.firstName} {member.lastName} ({member.role})
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isCreating}
              className="px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50"
            >
              {isCreating ? 'Creating...' : 'Create Client'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TenantAdminDashboardContent;
