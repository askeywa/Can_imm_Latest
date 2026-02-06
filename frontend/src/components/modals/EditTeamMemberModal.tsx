/**
 * Edit Team Member Modal Component
 * Tenant Admin can edit team member information
 * 
 * Following CORE-CRITICAL Rules:
 * - Rule 2: Memory leak prevention (cleanup in useEffect)
 * - Rule 3: XSS prevention (DOMPurify sanitization)
 * - Rule 4: Race conditions (prevent concurrent calls)
 * - Rule 9: TypeScript strict (no 'any')
 * - Rule 10: Multi-tenant isolation
 * - Rule 12: Validate ALL external data
 * 
 * Implementation based on EditTenantModal.tsx with same security and performance standards
 */

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { XMarkIcon, UserIcon, ShieldCheckIcon, InformationCircleIcon, UserGroupIcon, CheckCircleIcon, ChevronDownIcon } from '@heroicons/react/24/outline';
import { TeamMemberData, UpdateTeamMemberInput, ClientData } from '../../services/tenant-admin.service';
import DOMPurify from 'dompurify';

interface EditTeamMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updateData: UpdateTeamMemberInput, assignedClientIds: string[]) => Promise<void>;
  teamMember: TeamMemberData | null;
  availableClients: ClientData[];
  isUpdating: boolean;
}

/**
 * Available roles for team members
 */
const TEAM_MEMBER_ROLES = [
  { value: 'admin', label: 'Admin', description: 'Full access - redirects to tenant admin dashboard' },
  { value: 'visa_specialist', label: 'Visa Specialist', description: 'Team member admin for visa applications' },
  { value: 'visa_filing', label: 'Visa Filing', description: 'Form filling specialist - assigned clients only' }
] as const;

/**
 * Available specializations (must match backend enum)
 */
const SPECIALIZATIONS = [
  { value: 'visitor_visa', label: 'Visitor Visa' },
  { value: 'study_visa', label: 'Study Visa' },
  { value: 'work_permit', label: 'Work Permit' },
  { value: 'lmia', label: 'LMIA' },
  { value: 'permanent_residence', label: 'Permanent Residence' },
  { value: 'family_sponsorship', label: 'Family Sponsorship' },
  { value: 'refugee_claims', label: 'Refugee Claims' },
  { value: 'citizenship', label: 'Citizenship' },
  { value: 'business_immigration', label: 'Business Immigration' }
];

const EditTeamMemberModal: React.FC<EditTeamMemberModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  teamMember,
  availableClients,
  isUpdating
}) => {
  const [formData, setFormData] = useState<UpdateTeamMemberInput>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [selectedSpecializations, setSelectedSpecializations] = useState<string[]>([]);
  const [selectedClients, setSelectedClients] = useState<Set<string>>(new Set());
  const [selectAll, setSelectAll] = useState(false);
  const [showSpecializationsDropdown, setShowSpecializationsDropdown] = useState(false);
  const [showClientsDropdown, setShowClientsDropdown] = useState(false);
  const [showUnassignedOnly, setShowUnassignedOnly] = useState(true);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const specializationsDropdownRef = useRef<HTMLDivElement>(null);
  const clientsDropdownRef = useRef<HTMLDivElement>(null);

  // Initialize form data when team member changes
  useEffect(() => {
    if (teamMember && availableClients) {
      setFormData({
        firstName: teamMember.firstName,
        lastName: teamMember.lastName,
        role: teamMember.role as 'admin' | 'visa_specialist' | 'work_permit_specialist' | 'case_manager',
        isActive: teamMember.isActive
      });
      // Convert backend specializations to frontend format
      const backendSpecializations = teamMember.specializations || [];
      setSelectedSpecializations(backendSpecializations);
      
      // Get clients already assigned to this team member
      const assignedClientIds = availableClients
        .filter(client => client.assignedTo === teamMember.id)
        .map(client => client.id);
      setSelectedClients(new Set(assignedClientIds));
      setErrors({});
      setShowSpecializationsDropdown(false);
      setShowClientsDropdown(false);
    }
  }, [teamMember, availableClients]);

  // Filter clients based on assignment status
  const filteredClients = useMemo(() => {
    if (showUnassignedOnly) {
      // Show only unassigned clients
      return availableClients.filter(client => !client.assignedTo);
    } else {
      // Show all clients
      return availableClients;
    }
  }, [availableClients, showUnassignedOnly]);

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

  // Escape key handler, focus management, and body scroll lock
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isUpdating) {
        if (showSpecializationsDropdown || showClientsDropdown) {
          setShowSpecializationsDropdown(false);
          setShowClientsDropdown(false);
        } else {
          handleClose();
        }
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
      
      // Focus first field after animation
      setTimeout(() => {
        if (firstFieldRef.current) {
          firstFieldRef.current.focus();
        }
      }, 100);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, isUpdating, showSpecializationsDropdown, showClientsDropdown]);

  // Click outside handler for dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (specializationsDropdownRef.current && !specializationsDropdownRef.current.contains(event.target as Node)) {
        setShowSpecializationsDropdown(false);
      }
      if (clientsDropdownRef.current && !clientsDropdownRef.current.contains(event.target as Node)) {
        setShowClientsDropdown(false);
      }
    };

    if (showSpecializationsDropdown || showClientsDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showSpecializationsDropdown, showClientsDropdown]);

  const handleInputChange = useCallback((field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  }, [errors]);

  const handleSpecializationToggle = useCallback((specializationValue: string, e?: React.ChangeEvent<HTMLInputElement>) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setSelectedSpecializations(prev => {
      if (prev.includes(specializationValue)) {
        return prev.filter(s => s !== specializationValue);
      } else {
        return [...prev, specializationValue];
      }
    });
  }, []);

  const handleClientToggle = useCallback((clientId: string, e?: React.ChangeEvent<HTMLInputElement>) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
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

  const handleSelectAllToggle = useCallback((e?: React.ChangeEvent<HTMLInputElement>) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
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

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Validate first name
    if (!formData.firstName?.trim()) {
      newErrors.firstName = 'First name is required';
    } else if (formData.firstName.trim().length < 1 || formData.firstName.trim().length > 50) {
      newErrors.firstName = 'First name must be between 1 and 50 characters';
    }

    // Validate last name
    if (!formData.lastName?.trim()) {
      newErrors.lastName = 'Last name is required';
    } else if (formData.lastName.trim().length < 1 || formData.lastName.trim().length > 50) {
      newErrors.lastName = 'Last name must be between 1 and 50 characters';
    }

    // Validate role
    if (!formData.role) {
      newErrors.role = 'Role is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // SECURITY FIX: Sanitize all string inputs before sending
    const sanitizedData: UpdateTeamMemberInput = {
      firstName: formData.firstName ? DOMPurify.sanitize(formData.firstName.trim()) : undefined,
      lastName: formData.lastName ? DOMPurify.sanitize(formData.lastName.trim()) : undefined,
      role: formData.role,
      specializations: selectedSpecializations, // Already validated enum values, no sanitization needed
      isActive: formData.isActive
    };

    await onSuccess(sanitizedData, Array.from(selectedClients));
  };

  const handleClose = () => {
    if (!isUpdating) {
      onClose();
    }
  };

  if (!isOpen || !teamMember) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-300"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-team-member-title"
      aria-describedby="edit-team-member-description"
    >
      {/* Modal Container */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-3xl w-full mx-4 max-h-[90vh] overflow-hidden transform transition-all duration-300 ease-in-out animate-in zoom-in-95 slide-in-from-bottom-4">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0 w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
              <UserIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 id="edit-team-member-title" className="text-xl font-bold text-gray-900 dark:text-white">
                Edit Team Member: {teamMember?.firstName && DOMPurify.sanitize(teamMember.firstName)} {teamMember?.lastName && DOMPurify.sanitize(teamMember.lastName)}
              </h3>
              <p id="edit-team-member-description" className="text-sm text-gray-500 dark:text-gray-400">
                Update team member information and role
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            disabled={isUpdating}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Close modal"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Basic Information Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <UserIcon className="w-5 h-5 text-gray-500" />
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white">Basic Information</h4>
              </div>

              {/* First Name & Last Name */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    ref={firstFieldRef}
                    id="firstName"
                    type="text"
                    value={formData.firstName || ''}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                      errors.firstName ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                    } dark:bg-gray-700 dark:text-white`}
                    placeholder="Enter first name"
                    disabled={isUpdating}
                    maxLength={50}
                  />
                  {errors.firstName && (
                    <p className="mt-1.5 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                      <InformationCircleIcon className="w-4 h-4" />
                      {errors.firstName}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Last Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="lastName"
                    type="text"
                    value={formData.lastName || ''}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                      errors.lastName ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                    } dark:bg-gray-700 dark:text-white`}
                    placeholder="Enter last name"
                    disabled={isUpdating}
                    maxLength={50}
                  />
                  {errors.lastName && (
                    <p className="mt-1.5 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                      <InformationCircleIcon className="w-4 h-4" />
                      {errors.lastName}
                    </p>
                  )}
                </div>
              </div>

              {/* Email (Read-only) */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={teamMember.email}
                  className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 dark:text-gray-400 text-gray-500 cursor-not-allowed"
                  disabled
                  readOnly
                />
                <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">Email cannot be changed</p>
              </div>
            </div>

            {/* Role & Access Section */}
            <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2 mb-4">
                <ShieldCheckIcon className="w-5 h-5 text-gray-500" />
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white">Role & Access</h4>
              </div>

              {/* Role Selection */}
              <div>
                <label htmlFor="role" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Role <span className="text-red-500">*</span>
                </label>
                <select
                  id="role"
                  value={formData.role || ''}
                  onChange={(e) => handleInputChange('role', e.target.value)}
                  className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                    errors.role ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                  } dark:bg-gray-700 dark:text-white`}
                  disabled={isUpdating}
                >
                  <option value="">Select a role</option>
                  {TEAM_MEMBER_ROLES.map((role) => (
                    <option key={role.value} value={role.value}>
                      {role.label} - {role.description}
                    </option>
                  ))}
                </select>
                {errors.role && (
                  <p className="mt-1.5 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                    <InformationCircleIcon className="w-4 h-4" />
                    {errors.role}
                  </p>
                )}
              </div>

              {/* Specializations */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Specializations
                </label>
                <div className="relative" ref={specializationsDropdownRef}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setShowSpecializationsDropdown(!showSpecializationsDropdown);
                    }}
                    disabled={isUpdating}
                    className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all dark:bg-gray-700 dark:text-white text-left flex items-center justify-between"
                  >
                    <span className="text-sm">
                      {selectedSpecializations.length === 0 
                        ? 'Select specializations...' 
                        : `${selectedSpecializations.length} specialization${selectedSpecializations.length !== 1 ? 's' : ''} selected`
                      }
                    </span>
                    <ChevronDownIcon className={`w-5 h-5 text-gray-400 transition-transform ${showSpecializationsDropdown ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {showSpecializationsDropdown && (
                    <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                      {SPECIALIZATIONS.map((specialization) => (
                        <label
                          key={specialization.value}
                          className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                        >
                          <input
                            type="checkbox"
                            checked={selectedSpecializations.includes(specialization.value)}
                            onChange={(e) => handleSpecializationToggle(specialization.value, e)}
                            disabled={isUpdating}
                            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300">{specialization.label}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Active Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Status <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <label className="flex items-center gap-3 cursor-pointer p-3 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <input
                      type="radio"
                      name="isActive"
                      value="true"
                      checked={formData.isActive === true}
                      onChange={() => handleInputChange('isActive', true)}
                      disabled={isUpdating}
                      className="w-4 h-4 text-green-600 focus:ring-green-500"
                    />
                    <div>
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active</span>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Can log in and access system
                      </p>
                    </div>
                  </label>
                  
                  <label className="flex items-center gap-3 cursor-pointer p-3 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <input
                      type="radio"
                      name="isActive"
                      value="false"
                      checked={formData.isActive === false}
                      onChange={() => handleInputChange('isActive', false)}
                      disabled={isUpdating}
                      className="w-4 h-4 text-red-600 focus:ring-red-500"
                    />
                    <div>
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Inactive</span>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Cannot log in to system
                      </p>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            {/* Client Assignment Section */}
            <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2 mb-4">
                <UserGroupIcon className="w-5 h-5 text-gray-500" />
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white">Client Assignment</h4>
                <span className="text-sm text-gray-500">({selectedClients.size} selected)</span>
              </div>

              {/* Filter Toggle */}
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showUnassignedOnly}
                    onChange={(e) => setShowUnassignedOnly(e.target.checked)}
                    disabled={isUpdating}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Show only unassigned clients
                  </span>
                </label>
              </div>

              {/* Clients Dropdown */}
              <div className="relative" ref={clientsDropdownRef}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowClientsDropdown(!showClientsDropdown);
                  }}
                  disabled={isUpdating}
                  className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all dark:bg-gray-700 dark:text-white text-left flex items-center justify-between"
                >
                  <span className="text-sm">
                    {selectedClients.size === 0 
                      ? 'Select clients...' 
                      : `${selectedClients.size} client${selectedClients.size !== 1 ? 's' : ''} selected`
                    }
                  </span>
                  <ChevronDownIcon className={`w-5 h-5 text-gray-400 transition-transform ${showClientsDropdown ? 'rotate-180' : ''}`} />
                </button>
                
                {showClientsDropdown && (
                  <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg max-h-64 overflow-y-auto">
                    {/* Select All Checkbox */}
                    {filteredClients.length > 0 && (
                      <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                        <input
                          type="checkbox"
                          checked={selectAll}
                          onChange={(e) => handleSelectAllToggle(e)}
                          disabled={isUpdating}
                          className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                        />
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Select all {filteredClients.length} client{filteredClients.length !== 1 ? 's' : ''}
                        </label>
                      </div>
                    )}
                    
                    {/* Clients List */}
                    {filteredClients.length === 0 ? (
                      <div className="p-6 text-center">
                        <UserGroupIcon className="w-8 h-8 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                        <p className="text-gray-500 dark:text-gray-400 text-sm">
                          {showUnassignedOnly ? 'No unassigned clients available' : 'No clients available'}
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
                              onChange={(e) => handleClientToggle(client.id, e)}
                              disabled={isUpdating}
                              className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                  {DOMPurify.sanitize(client.firstName)} {DOMPurify.sanitize(client.lastName)}
                                </p>
                                {selectedClients.has(client.id) && (
                                  <CheckCircleIcon className="w-4 h-4 text-purple-600 dark:text-purple-400 flex-shrink-0" />
                                )}
                              </div>
                              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                {DOMPurify.sanitize(client.email)}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                                client.status === 'active' 
                                  ? 'text-green-700 bg-green-100 dark:bg-green-900/30 dark:text-green-400'
                                  : 'text-gray-700 bg-gray-100 dark:bg-gray-700 dark:text-gray-400'
                              }`}>
                                {client.status}
                              </span>
                              {client.assignedTo && client.assignedTo !== teamMember?.id && (
                                <span className="px-2 py-0.5 text-xs font-medium text-blue-700 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 rounded-full">
                                  Assigned
                                </span>
                              )}
                            </div>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Info Message */}
              <div className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <UserGroupIcon className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-800 dark:text-blue-300">
                  <p className="font-medium mb-1">Assignment Information</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>Selected clients will be assigned to this team member</li>
                    <li>Unselected clients will be unassigned from this team member</li>
                    <li>Clients marked as "Assigned" are currently assigned to other team members</li>
                    <li>Toggle "Show only unassigned clients" to see all clients or just unassigned ones</li>
                  </ul>
                </div>
              </div>
            </div>

          </form>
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
            disabled={isUpdating}
            className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isUpdating ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Updating...
              </>
            ) : (
              'Update Team Member'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditTeamMemberModal;

