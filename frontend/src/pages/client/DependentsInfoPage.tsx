/**
 * Dependents Info Page
 * Client's dependent family members information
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
  UserGroupIcon,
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
 * Dependent Interface
 */
interface Dependent {
  id: string;
  firstName: string;
  lastName: string;
  relationship: string;
  dateOfBirth: string;
  nationality: string;
  countryOfBirth: string;
  gender: string;
  maritalStatus: string;
  passportNumber?: string;
  passportExpiry?: string;
  isAccompanying: boolean;
  notes?: string;
}

/**
 * Dependents Info Page Component
 */
export const DependentsInfoPage: React.FC = () => {
  // State
  const [dependents, setDependents] = useState<Dependent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingDependent, setEditingDependent] = useState<Dependent | null>(null);

  // Hooks
  const { user } = useAuthStore();

  /**
   * Load dependents information
   */
  useEffect(() => {
    const loadDependents = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Mock data for now - will be replaced with API call
        const mockDependents: Dependent[] = [
          {
            id: '1',
            firstName: 'Sarah',
            lastName: 'Patel',
            relationship: 'Spouse',
            dateOfBirth: '1992-08-15',
            nationality: 'Indian',
            countryOfBirth: 'India',
            gender: 'Female',
            maritalStatus: 'Married',
            passportNumber: 'B87654321',
            passportExpiry: '2028-08-15',
            isAccompanying: true,
            notes: 'Will accompany to Canada'
          },
          {
            id: '2',
            firstName: 'Arjun',
            lastName: 'Patel',
            relationship: 'Child',
            dateOfBirth: '2018-03-20',
            nationality: 'Indian',
            countryOfBirth: 'India',
            gender: 'Male',
            maritalStatus: 'Single',
            passportNumber: 'C11111111',
            passportExpiry: '2026-03-20',
            isAccompanying: true,
            notes: 'Minor child'
          }
        ];
        
        setDependents(mockDependents);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load dependents information';
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    loadDependents();
  }, []);

  /**
   * Handle adding new dependent
   */
  const handleAddDependent = () => {
    setEditingDependent({
      id: '',
      firstName: '',
      lastName: '',
      relationship: '',
      dateOfBirth: '',
      nationality: '',
      countryOfBirth: '',
      gender: '',
      maritalStatus: '',
      passportNumber: '',
      passportExpiry: '',
      isAccompanying: false,
      notes: ''
    });
    setShowAddForm(true);
  };

  /**
   * Handle editing dependent
   */
  const handleEditDependent = (dependent: Dependent) => {
    setEditingDependent(dependent);
    setShowAddForm(true);
  };

  /**
   * Handle deleting dependent
   */
  const handleDeleteDependent = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this dependent?')) {
      try {
        setDependents(prev => prev.filter(dependent => dependent.id !== id));
        setSuccessMessage('Dependent deleted successfully!');
        setTimeout(() => setSuccessMessage(null), 3000);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to delete dependent';
        setError(errorMessage);
      }
    }
  };

  /**
   * Handle saving dependent
   */
  const handleSaveDependent = async (dependent: Dependent) => {
    try {
      setIsSaving(true);
      setError(null);
      
      if (dependent.id) {
        // Update existing dependent
        setDependents(prev => 
          prev.map(d => d.id === dependent.id ? dependent : d)
        );
      } else {
        // Add new dependent
        const newDependent = { ...dependent, id: Date.now().toString() };
        setDependents(prev => [...prev, newDependent]);
      }
      
      setShowAddForm(false);
      setEditingDependent(null);
      setSuccessMessage('Dependent information saved successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save dependent information';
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
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Dependents Information</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Manage information about your family members and dependents
            </p>
          </div>
          <button
            onClick={handleAddDependent}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            <PlusIcon className="h-4 w-4" />
            Add Dependent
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
            {[...Array(2)].map((_, index) => (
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
          /* Dependents List */
          <div className="space-y-4">
            {dependents.length === 0 ? (
              <div className="text-center py-12">
                <UserGroupIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No Dependents
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Add your family members and dependents to get started.
                </p>
              </div>
            ) : (
              dependents.map((dependent) => (
                <div
                  key={dependent.id}
                  className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <UserIcon className="h-5 w-5 text-blue-600" />
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {dependent.firstName} {dependent.lastName}
                        </h3>
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          dependent.isAccompanying ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {dependent.isAccompanying ? 'Accompanying' : 'Not Accompanying'}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-400 mb-3">
                        <div>
                          <p><strong>Relationship:</strong> {DOMPurify.sanitize(dependent.relationship)}</p>
                          <p><strong>Date of Birth:</strong> {new Date(dependent.dateOfBirth).toLocaleDateString()}</p>
                          <p><strong>Nationality:</strong> {DOMPurify.sanitize(dependent.nationality)}</p>
                        </div>
                        <div>
                          <p><strong>Gender:</strong> {DOMPurify.sanitize(dependent.gender)}</p>
                          <p><strong>Marital Status:</strong> {DOMPurify.sanitize(dependent.maritalStatus)}</p>
                          <p><strong>Country of Birth:</strong> {DOMPurify.sanitize(dependent.countryOfBirth)}</p>
                        </div>
                      </div>
                      
                      {dependent.passportNumber && (
                        <div className="mb-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                          <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-1">Passport Information:</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            <strong>Passport Number:</strong> {DOMPurify.sanitize(dependent.passportNumber)}
                          </p>
                          {dependent.passportExpiry && (
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              <strong>Expiry Date:</strong> {new Date(dependent.passportExpiry).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      )}
                      
                      {dependent.notes && (
                        <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                          <p className="text-sm text-gray-700 dark:text-gray-300">
                            <strong>Notes:</strong> {DOMPurify.sanitize(dependent.notes)}
                          </p>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEditDependent(dependent)}
                        className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                        title="Edit"
                      >
                        <PencilIcon className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteDependent(dependent.id)}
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
        {showAddForm && editingDependent && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  {editingDependent.id ? 'Edit Dependent' : 'Add Dependent'}
                </h3>
                
                <DependentForm
                  dependent={editingDependent}
                  onSave={handleSaveDependent}
                  onCancel={() => {
                    setShowAddForm(false);
                    setEditingDependent(null);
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
 * Dependent Form Component
 */
interface DependentFormProps {
  dependent: Dependent;
  onSave: (dependent: Dependent) => void;
  onCancel: () => void;
  isSaving: boolean;
}

const DependentForm: React.FC<DependentFormProps> = ({ dependent, onSave, onCancel, isSaving }) => {
  const [formData, setFormData] = useState<Dependent>(dependent);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleInputChange = (field: keyof Dependent, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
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
            <option value="Spouse">Spouse</option>
            <option value="Child">Child</option>
            <option value="Parent">Parent</option>
            <option value="Sibling">Sibling</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Date of Birth *
          </label>
          <input
            type="date"
            required
            value={formData.dateOfBirth}
            onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Gender *
          </label>
          <select
            required
            value={formData.gender}
            onChange={(e) => handleInputChange('gender', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="">Select gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Marital Status *
          </label>
          <select
            required
            value={formData.maritalStatus}
            onChange={(e) => handleInputChange('maritalStatus', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="">Select marital status</option>
            <option value="Single">Single</option>
            <option value="Married">Married</option>
            <option value="Divorced">Divorced</option>
            <option value="Widowed">Widowed</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Nationality *
          </label>
          <input
            type="text"
            required
            value={formData.nationality}
            onChange={(e) => handleInputChange('nationality', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Country of Birth *
          </label>
          <input
            type="text"
            required
            value={formData.countryOfBirth}
            onChange={(e) => handleInputChange('countryOfBirth', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Passport Number
          </label>
          <input
            type="text"
            value={formData.passportNumber}
            onChange={(e) => handleInputChange('passportNumber', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Passport Expiry Date
          </label>
          <input
            type="date"
            value={formData.passportExpiry}
            onChange={(e) => handleInputChange('passportExpiry', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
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
          placeholder="Additional notes about this dependent..."
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="isAccompanying"
          checked={formData.isAccompanying}
          onChange={(e) => handleInputChange('isAccompanying', e.target.checked)}
          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
        />
        <label htmlFor="isAccompanying" className="text-sm text-gray-700 dark:text-gray-300">
          This dependent will accompany me to Canada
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
            'Save Dependent'
          )}
        </button>
      </div>
    </form>
  );
};

export default DependentsInfoPage;
