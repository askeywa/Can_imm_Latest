/**
 * Custom hook for managing personal information state and operations
 * Handles loading, saving, validation, and state management
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { z } from 'zod';
import { apiClient } from '../services/api-client';
// import { TypeSafeOnChange, NestedValidationErrors } from '../types/form.types';

// Zod schema for runtime validation
const PersonalInfoSchema = z.object({
  firstName: z.string(),
  lastName: z.string(),
  hasOtherNames: z.boolean(),
  otherFirstName: z.string(),
  otherLastName: z.string(),
  sex: z.enum(['Male', 'Female', 'Others', '']),
  dateOfBirth: z.string(),
  placeOfBirth: z.string(),
  countryOfBirth: z.string(),
  citizenship: z.string(),
  currentResidence: z.array(z.object({
    country: z.string(),
    status: z.string(),
    other: z.string(),
    from: z.string(),
    to: z.string()
  })),
  applyingFrom: z.object({
    sameAsResidence: z.boolean(),
    country: z.string(),
    status: z.string(),
    other: z.string(),
    from: z.string(),
    to: z.string()
  }),
  maritalStatus: z.object({
    current: z.string(),
    dateOfMarriage: z.string(),
    spouseName: z.object({
      familyName: z.string(),
      givenName: z.string()
    })
  }),
  previousMaritalStatus: z.object({
    hasPrevious: z.boolean(),
    spouseName: z.object({
      familyName: z.string(),
      givenName: z.string()
    }),
    dateOfBirth: z.string(),
    relationshipType: z.string(),
    from: z.string(),
    to: z.string()
  }),
  languages: z.object({
    nativeLanguage: z.string(),
    communicateIn: z.string(),
    takenTest: z.boolean(),
    englishTest: z.object({
      testType: z.string(),
      listening: z.number(),
      reading: z.number(),
      writing: z.number(),
      speaking: z.number()
    }),
    frenchTest: z.object({
      testType: z.string(),
      listening: z.number(),
      reading: z.number(),
      writing: z.number(),
      speaking: z.number()
    })
  }),
  passport: z.object({
    passportNumber: z.string(),
    countryOfIssue: z.string(),
    issueDate: z.string(),
    expiryDate: z.string(),
    taiwanPassport: z.boolean(),
    israeliPassport: z.boolean()
  }),
  nationalIdentity: z.object({
    hasDocument: z.boolean(),
    documentNumber: z.string(),
    countryOfIssue: z.string(),
    issueDate: z.string(),
    expiryDate: z.string()
  }),
  usPrCard: z.object({
    hasCard: z.boolean(),
    cardNumber: z.string(),
    expiryDate: z.string()
  }),
  contactInfo: z.object({
    telephone: z.object({
      number: z.string(),
      type: z.string()
    }),
    alternateTelephone: z.object({
      number: z.string(),
      type: z.string()
    }),
    fax: z.object({
      number: z.string(),
      type: z.string()
    }),
    email: z.string()
  })
});

// Types for personal information
export interface PersonalInfo {
  firstName: string;
  lastName: string;
  hasOtherNames: boolean;
  otherFirstName: string;
  otherLastName: string;
  sex: 'Male' | 'Female' | 'Others' | '';
  dateOfBirth: string;
  placeOfBirth: string;
  countryOfBirth: string;
  citizenship: string;
  currentResidence: Array<{
    country: string;
    status: string;
    other: string;
    from: string;
    to: string;
  }>;
  applyingFrom: {
    sameAsResidence: boolean;
    country: string;
    status: string;
    other: string;
    from: string;
    to: string;
  };
  maritalStatus: {
    current: string;
    dateOfMarriage: string;
    spouseName: {
      familyName: string;
      givenName: string;
    };
  };
  previousMaritalStatus: {
    hasPrevious: boolean;
    spouseName: {
      familyName: string;
      givenName: string;
    };
    dateOfBirth: string;
    relationshipType: string;
    from: string;
    to: string;
  };
  languages: {
    nativeLanguage: string;
    communicateIn: string;
    takenTest: boolean;
    englishTest: {
      testType: string;
      listening: number;
      reading: number;
      writing: number;
      speaking: number;
    };
    frenchTest: {
      testType: string;
      listening: number;
      reading: number;
      writing: number;
      speaking: number;
    };
  };
  passport: {
    passportNumber: string;
    countryOfIssue: string;
    issueDate: string;
    expiryDate: string;
    taiwanPassport: boolean;
    israeliPassport: boolean;
  };
  nationalIdentity: {
    hasDocument: boolean;
    documentNumber: string;
    countryOfIssue: string;
    issueDate: string;
    expiryDate: string;
  };
  usPrCard: {
    hasCard: boolean;
    cardNumber: string;
    expiryDate: string;
  };
  contactInfo: {
    telephone: {
      number: string;
      type: string;
    };
    alternateTelephone: {
      number: string;
      type: string;
    };
    fax: {
      number: string;
      type: string;
    };
    email: string;
  };
}

// Validation result type
export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

// Hook return type
export interface UsePersonalInfoReturn {
  personalInfo: PersonalInfo;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  successMessage: string | null;
  validationErrors: Record<string, string>;
  handleInputChange: (field: string, value: unknown) => void;
  validateField: (field: string, value: unknown) => string | null;
  validateForm: () => ValidationResult;
  savePersonalInfo: () => Promise<boolean>;
  loadPersonalInfo: () => Promise<void>;
  clearMessages: () => void;
}

// Initial state
const initialPersonalInfo: PersonalInfo = {
  firstName: '',
  lastName: '',
  hasOtherNames: false,
  otherFirstName: '',
  otherLastName: '',
  sex: '',
  dateOfBirth: '',
  placeOfBirth: '',
  countryOfBirth: '',
  citizenship: '',
  currentResidence: [{
    country: '',
    status: '',
    other: '',
    from: '',
    to: ''
  }],
  applyingFrom: {
    sameAsResidence: true,
    country: '',
    status: '',
    other: '',
    from: '',
    to: ''
  },
  maritalStatus: {
    current: '',
    dateOfMarriage: '',
    spouseName: {
      familyName: '',
      givenName: ''
    }
  },
  previousMaritalStatus: {
    hasPrevious: false,
    spouseName: {
      familyName: '',
      givenName: ''
    },
    dateOfBirth: '',
    relationshipType: '',
    from: '',
    to: ''
  },
  languages: {
    nativeLanguage: '',
    communicateIn: '',
    takenTest: false,
    englishTest: {
      testType: '',
      listening: 0,
      reading: 0,
      writing: 0,
      speaking: 0
    },
    frenchTest: {
      testType: '',
      listening: 0,
      reading: 0,
      writing: 0,
      speaking: 0
    }
  },
  passport: {
    passportNumber: '',
    countryOfIssue: '',
    issueDate: '',
    expiryDate: '',
    taiwanPassport: false,
    israeliPassport: false
  },
  nationalIdentity: {
    hasDocument: false,
    documentNumber: '',
    countryOfIssue: '',
    issueDate: '',
    expiryDate: ''
  },
  usPrCard: {
    hasCard: false,
    cardNumber: '',
    expiryDate: ''
  },
  contactInfo: {
    telephone: {
      number: '',
      type: 'Residence'
    },
    alternateTelephone: {
      number: '',
      type: 'Cellular'
    },
    fax: {
      number: '',
      type: 'Business'
    },
    email: ''
  }
};

export const usePersonalInfo = (): UsePersonalInfoReturn => {
  const [personalInfo, setPersonalInfo] = useState<PersonalInfo>(initialPersonalInfo);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  
  // Rate limiting state
  const [saveAttempts, setSaveAttempts] = useState(0);
  const [lastSaveTime, setLastSaveTime] = useState<Date | null>(null);
  
  // Timeout ref for cleanup
  const lastTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Load personal information
  const loadPersonalInfo = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await apiClient.get<{ profile?: { personalInfo?: any } }>('/client/my-profile');
      
      if (response.data?.profile?.personalInfo) {
        const rawData = response.data.profile.personalInfo;
        
        // Validate the data structure at runtime
        try {
          const loadedData = PersonalInfoSchema.parse(rawData);
        
          setPersonalInfo({ ...initialPersonalInfo, ...loadedData });
        } catch (validationError) {
          console.error('Personal info validation failed:', validationError);
          setError('Invalid data format received from server');
          // Fallback to initial state
          setPersonalInfo(initialPersonalInfo);
        }
      } else {
        // No personal info data, use initial state
        setPersonalInfo(initialPersonalInfo);
      }
    } catch (err) {
      console.error('Error loading personal info:', err);
      setError('Failed to load personal information');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Validate individual field
  const validateField = useCallback((field: string, value: unknown): string | null => {
    try {
      // Create a partial schema for single field validation
      const fieldPath = field.split('.');
      let schema = PersonalInfoSchema;
      
      // Navigate to nested schema
      for (const key of fieldPath) {
        if (schema && typeof schema === 'object' && 'shape' in schema) {
          schema = (schema as any).shape[key];
        } else {
          return 'Invalid field path';
        }
      }
      
      // Validate value against schema
      if (schema) {
        schema.parse(value);
        return null; // Valid
      }
      
      return 'Field not found in schema';
    } catch (error) {
      if (error instanceof z.ZodError) {
        return error.issues[0].message;
      }
      return 'Validation error';
    }
  }, []);

  // Validate entire form using Zod schema
  const validateForm = useCallback((): ValidationResult => {
    try {
      PersonalInfoSchema.parse(personalInfo);
      setValidationErrors({});
      return { valid: true, errors: [] };
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Record<string, string> = {};
        const errorMessages: string[] = [];
        
        error.issues.forEach((err: any) => {
          const path = err.path.join('.');
          fieldErrors[path] = err.message;
          errorMessages.push(`${path}: ${err.message}`);
        });
        
        setValidationErrors(fieldErrors);
        return { valid: false, errors: errorMessages };
      }
      return { valid: false, errors: ['Validation failed'] };
    }
  }, [personalInfo]);

  // Type-safe nested property update helper
  const updateNestedProperty = useCallback(<T extends Record<string, any>>(
    obj: T,
    path: string,
    value: unknown
  ): T | null => {
    try {
      const keys = path.split('.');
      const newObj = JSON.parse(JSON.stringify(obj)); // Deep clone
      let current: any = newObj;
      
      // Navigate to the nested property
      for (let i = 0; i < keys.length - 1; i++) {
        if (typeof current[keys[i]] !== 'object' || current[keys[i]] === null) {
          return null; // Invalid path
        }
        current = current[keys[i]];
      }
      
      // Set the value with proper type conversion
      const lastKey = keys[keys.length - 1];
      
      // Convert numeric fields to numbers for language tests
      if (path.includes('englishTest') || path.includes('frenchTest')) {
        const numericFields = ['listening', 'reading', 'writing', 'speaking'];
        if (numericFields.includes(lastKey)) {
          const numValue = typeof value === 'string' ? parseFloat(value) : Number(value);
          current[lastKey] = isNaN(numValue) ? 0 : numValue;
        } else {
          current[lastKey] = value;
        }
      } else {
        current[lastKey] = value;
      }
      
      return newObj;
    } catch (error) {
      console.error('Error updating nested property:', error);
      return null;
    }
  }, []);

  // Handle input changes with real-time validation
  const handleInputChange = useCallback((field: string, value: unknown) => {
    setPersonalInfo(prev => {
      const result = updateNestedProperty(prev, field, value);
      if (!result) {
        console.error('Invalid field path:', field);
        return prev; // Return unchanged state on error
      }
      return result;
    });
    
    // Real-time validation
    const fieldError = validateField(field, value);
    setValidationErrors(prev => ({
      ...prev,
      [field]: fieldError || ''
    }));
  }, [validateField, updateNestedProperty]);

  // Save personal information with rate limiting
  const savePersonalInfo = useCallback(async (): Promise<boolean> => {
    try {
      // Rate limiting check
      const now = new Date();
      if (lastSaveTime && now.getTime() - lastSaveTime.getTime() < 2000) {
        setError('Please wait before saving again (rate limited)');
        return false;
      }
      
      // Check save attempts
      if (saveAttempts >= 5) {
        setError('Too many save attempts. Please wait before trying again.');
        return false;
      }
      
      setIsSaving(true);
      setError(null);
      setSuccessMessage(null);
      
      // Validate form before saving
      const validation = validateForm();
      if (!validation.valid) {
        setError(validation.errors.join(', '));
        setSaveAttempts(prev => prev + 1);
        return false;
      }
      
      const updateData = {
        firstName: personalInfo.firstName,
        lastName: personalInfo.lastName,
        personalInfo: personalInfo
      };
      
      await apiClient.put('/client/my-profile', updateData);
      setSuccessMessage('Personal information updated successfully!');
      
      // Reset rate limiting on successful save
      setSaveAttempts(0);
      setLastSaveTime(now);
      
      // Clear success message after 3 seconds with cleanup
      const timeoutId = setTimeout(() => setSuccessMessage(null), 3000);
      
      // Store timeout ID for cleanup
      lastTimeoutRef.current = timeoutId;
      
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update personal information';
      setError(errorMessage);
      setSaveAttempts(prev => prev + 1);
      setLastSaveTime(new Date());
      return false;
    } finally {
      setIsSaving(false);
    }
  }, [personalInfo, validateForm, lastSaveTime, saveAttempts]);

  // Clear messages
  const clearMessages = useCallback(() => {
    setError(null);
    setSuccessMessage(null);
    setValidationErrors({});
  }, []);

  // Load data on mount
  useEffect(() => {
    loadPersonalInfo();
  }, [loadPersonalInfo]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (lastTimeoutRef.current) {
        clearTimeout(lastTimeoutRef.current);
      }
    };
  }, []);

  return {
    personalInfo,
    isLoading,
    isSaving,
    error,
    successMessage,
    validationErrors,
    handleInputChange,
    validateField,
    validateForm,
    savePersonalInfo,
    loadPersonalInfo,
    clearMessages
  };
};
