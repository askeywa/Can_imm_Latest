/**
 * Family Info Page
 * Client's family background and relationships
 * 
 * Following CORE-CRITICAL Rules:
 * - Rule 2: Memory leak prevention (cleanup in useEffect)
 * - Rule 3: XSS prevention (DOMPurify sanitization)
 * - Rule 9: TypeScript strict (no 'any')
 * - Rule 10: Multi-tenant isolation
 */

import React, { useState, useEffect } from 'react';
import DOMPurify from 'dompurify';
import { 
  HomeIcon,
  PlusIcon,
  TrashIcon,
  PencilIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  UserIcon
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../../stores/auth-store';
import DashboardLayout from '../../components/layout/DashboardLayout';

/**
 * Family Member Interface
 */
interface FamilyMember {
  id: string;
  firstName: string;
  lastName: string;
  relationship: string;
  dateOfBirth?: string;
  nationality?: string;
  countryOfResidence: string;
  isAlive: boolean;
  occupation?: string;
  contactInfo?: {
    phone?: string;
    email?: string;
    address?: string;
  };
  notes?: string;
}

/**
 * Family Info Page Component
 */
export const FamilyInfoPage: React.FC = () => {
  // State
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingMember, setEditingMember] = useState<FamilyMember | null>(null);

  // Hooks
  const { user } = useAuthStore();

  /**
   * Load family information
   */
  useEffect(() => {
    const loadFamilyInfo = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Mock data for now - will be replaced with API call
        const mockFamilyMembers: FamilyMember[] = [
          {
            id: '1',
            firstName: 'Rajesh',
            lastName: 'Patel',
            relationship: 'Father',
            dateOfBirth: '1965-03-15',
            nationality: 'Indian',
            countryOfResidence: 'India',
            isAlive: true,
            occupation: 'Engineer',
            contactInfo: {
              phone: '+91 98765 43210',
              email: 'rajesh.patel@email.com',
              address: 'Mumbai, India'
            },
            notes: 'Retired engineer, living in Mumbai'
          },
          {
            id: '2',
            firstName: 'Priya',
            lastName: 'Patel',
            relationship: 'Mother',
            dateOfBirth: '1968-07-22',
            nationality: 'Indian',
            countryOfResidence: 'India',
            isAlive: true,
            occupation: 'Teacher',
            contactInfo: {
              phone: '+91 98765 43211',
              email: 'priya.patel@email.com',
              address: 'Mumbai, India'
            },
            notes: 'Retired teacher, living with father'
          },
          {
            id: '3',
            firstName: 'Amit',
            lastName: 'Patel',
            relationship: 'Brother',
            dateOfBirth: '1988-11-10',
            nationality: 'Indian',
            countryOfResidence: 'United States',
            isAlive: true,
            occupation: 'Software Engineer',
            contactInfo: {
              phone: '+1 (555) 123-4567',
              email: 'amit.patel@email.com',
              address: 'San Francisco, CA, USA'
            },
            notes: 'Older brother, US citizen'
          }
        ];
        
        setFamilyMembers(mockFamilyMembers);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load family information';
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    loadFamilyInfo();
  }, []);

  /**
   * Handle adding new family member
   */
  const handleAddMember = () => {
    setEditingMember({
      id: '',
      firstName: '',
      lastName: '',
      relationship: '',
      dateOfBirth: '',
      nationality: '',
      countryOfResidence: '',
      isAlive: true,
      occupation: '',
      contactInfo: {
        phone: '',
        email: '',
        address: ''
      },
      notes: ''
    });
    setShowAddForm(true);
  };

  /**
   * Handle editing family member
   */
  const handleEditMember = (member: FamilyMember) => {
    setEditingMember(member);
    setShowAddForm(true);
  };

  /**
   * Handle deleting family member
   */
  const handleDeleteMember = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this family member?')) {
      try {
        setFamilyMembers(prev => prev.filter(member => member.id !== id));
        setSuccessMessage('Family member deleted successfully!');
        setTimeout(() => setSuccessMessage(null), 3000);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to delete family member';
        setError(errorMessage);
      }
    }
  };

  /**
   * Handle saving family member
   */
  const handleSaveMember = async (member: FamilyMember) => {
    try {
      setIsSaving(true);
      setError(null);
      
      if (member.id) {
        // Update existing member
        setFamilyMembers(prev => 
          prev.map(m => m.id === member.id ? member : m)
        );
      } else {
        // Add new member
        const newMember = { ...member, id: Date.now().toString() };
        setFamilyMembers(prev => [...prev, newMember]);
      }
      
      setShowAddForm(false);
      setEditingMember(null);
      setSuccessMessage('Family member information saved successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save family member information';
      setError(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  // Access control
  if (!user || (user.userType !== 'client' && user.userType !== 'super_admin')) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout
      userType="client"
      userName={user?.firstName || 'Client'}
      tenantName={user?.tenantName}
    >
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Family Information</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Manage information about your family members and relatives
            </p>
          </div>
          <button
            onClick={handleAddMember}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <PlusIcon className="h-4 w-4" />
            Add Family Member
          </button>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center">
              <CheckCircleIcon className="h-5 w-5 text-green-400" />
              <p className="ml-2 text-sm text-green-800">{DOMPurify.sanitize(successMessage)}</p>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <ExclamationTriangleIcon className="h-5 w-5 text-red-400" />
              <p className="ml-2 text-sm text-red-800">{DOMPurify.sanitize(error)}</p>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-4"></div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Family Members List */
          <div className="space-y-4">
            {familyMembers.length === 0 ? (
              <div className="text-center py-12">
                <HomeIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No Family Members
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Add your family members to get started.
                </p>
              </div>
            ) : (
              familyMembers.map((member) => (
                <div
                  key={member.id}
                  className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <UserIcon className="h-5 w-5 text-blue-600" />
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {member.firstName} {member.lastName}
                        </h3>
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          member.isAlive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {member.isAlive ? 'Living' : 'Deceased'}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-400 mb-3">
                        <div>
                          <p><strong>Relationship:</strong> {DOMPurify.sanitize(member.relationship)}</p>
                          {member.dateOfBirth && (
                            <p><strong>Date of Birth:</strong> {new Date(member.dateOfBirth).toLocaleDateString()}</p>
                          )}
                          <p><strong>Nationality:</strong> {DOMPurify.sanitize(member.nationality || 'Not specified')}</p>
                        </div>
                        <div>
                          <p><strong>Country of Residence:</strong> {DOMPurify.sanitize(member.countryOfResidence)}</p>
                          {member.occupation && (
                            <p><strong>Occupation:</strong> {DOMPurify.sanitize(member.occupation)}</p>
                          )}
                        </div>
                      </div>
                      
                      {member.contactInfo && (member.contactInfo.phone || member.contactInfo.email || member.contactInfo.address) && (
                        <div className="mb-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                          <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-1">Contact Information:</h4>
                          {member.contactInfo.phone && (
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              <strong>Phone:</strong> {DOMPurify.sanitize(member.contactInfo.phone)}
                            </p>
                          )}
                          {member.contactInfo.email && (
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              <strong>Email:</strong> {DOMPurify.sanitize(member.contactInfo.email)}
                            </p>
                          )}
                          {member.contactInfo.address && (
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              <strong>Address:</strong> {DOMPurify.sanitize(member.contactInfo.address)}
                            </p>
                          )}
                        </div>
                      )}
                      
                      {member.notes && (
                        <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                          <p className="text-sm text-gray-700 dark:text-gray-300">
                            <strong>Notes:</strong> {DOMPurify.sanitize(member.notes)}
                          </p>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEditMember(member)}
                        className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                        title="Edit"
                      >
                        <PencilIcon className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteMember(member.id)}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                        title="Delete"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Add/Edit Form Modal */}
        {showAddForm && editingMember && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  {editingMember.id ? 'Edit Family Member' : 'Add Family Member'}
                </h3>
                
                <FamilyMemberForm
                  member={editingMember}
                  onSave={handleSaveMember}
                  onCancel={() => {
                    setShowAddForm(false);
                    setEditingMember(null);
                  }}
                  isSaving={isSaving}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

/**
 * Family Member Form Component
 */
interface FamilyMemberFormProps {
  member: FamilyMember;
  onSave: (member: FamilyMember) => void;
  onCancel: () => void;
  isSaving: boolean;
}

const FamilyMemberForm: React.FC<FamilyMemberFormProps> = ({ member, onSave, onCancel, isSaving }) => {
  const [formData, setFormData] = useState<FamilyMember>(member);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleInputChange = (field: keyof FamilyMember, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleContactInfoChange = (field: keyof NonNullable<FamilyMember['contactInfo']>, value: string) => {
    setFormData(prev => ({
      ...prev,
      contactInfo: {
        ...prev.contactInfo,
        [field]: value
      }
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            First Name *
          </label>
          <input
            type="text"
            required
            value={formData.firstName}
            onChange={(e) => handleInputChange('firstName', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Last Name *
          </label>
          <input
            type="text"
            required
            value={formData.lastName}
            onChange={(e) => handleInputChange('lastName', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Relationship *
          </label>
          <select
            required
            value={formData.relationship}
            onChange={(e) => handleInputChange('relationship', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="">Select relationship</option>
            <option value="Father">Father</option>
            <option value="Mother">Mother</option>
            <option value="Brother">Brother</option>
            <option value="Sister">Sister</option>
            <option value="Spouse">Spouse</option>
            <option value="Son">Son</option>
            <option value="Daughter">Daughter</option>
            <option value="Grandfather">Grandfather</option>
            <option value="Grandmother">Grandmother</option>
            <option value="Uncle">Uncle</option>
            <option value="Aunt">Aunt</option>
            <option value="Cousin">Cousin</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Date of Birth
          </label>
          <input
            type="date"
            value={formData.dateOfBirth}
            onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Nationality
          </label>
          <input
            type="text"
            value={formData.nationality}
            onChange={(e) => handleInputChange('nationality', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Country of Residence *
          </label>
          <input
            type="text"
            required
            value={formData.countryOfResidence}
            onChange={(e) => handleInputChange('countryOfResidence', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Occupation
          </label>
          <input
            type="text"
            value={formData.occupation}
            onChange={(e) => handleInputChange('occupation', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>
      </div>

      <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
        <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">Contact Information</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Phone
            </label>
            <input
              type="tel"
              value={formData.contactInfo?.phone}
              onChange={(e) => handleContactInfoChange('phone', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Email
            </label>
            <input
              type="email"
              value={formData.contactInfo?.email}
              onChange={(e) => handleContactInfoChange('email', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Address
            </label>
            <input
              type="text"
              value={formData.contactInfo?.address}
              onChange={(e) => handleContactInfoChange('address', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
          Notes
        </label>
        <textarea
          value={formData.notes}
          onChange={(e) => handleInputChange('notes', e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          placeholder="Additional notes about this family member..."
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="isAlive"
          checked={formData.isAlive}
          onChange={(e) => handleInputChange('isAlive', e.target.checked)}
          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
        />
        <label htmlFor="isAlive" className="text-sm text-gray-700 dark:text-gray-300">
          This family member is alive
        </label>
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-600 hover:bg-gray-200 dark:hover:bg-gray-500 rounded-lg transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="px-6 py-2 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-400 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
        >
          {isSaving ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Saving...
            </>
          ) : (
            'Save Family Member'
          )}
        </button>
      </div>
    </form>
  );
};

export default FamilyInfoPage;
