/**
 * Visa History Types
 * Type definitions for visa history form and data
 */

export type Country = 'Canada' | 'USA' | 'UK' | 'Australia' | 'New Zealand' | 'Other';

export type VisaStatus = 'Approved' | 'Rejected' | 'Pending' | 'Withdrawn' | 'Other' | '';

export type CurrentStatus = 'Valid' | 'Expired' | 'Cancelled';

export interface VisaApplication {
  id: string;
  country: Country;
  uciNumber: string;
  applicationNumber: string;
  visaType: string;
  applicationDate: string;
  status: VisaStatus;
  decisionDate?: string;
  expiryDate?: string;
  rejectionReason?: string;
  notes?: string;
  additionalNotes?: string;
  documents?: string[]; // Array of file URLs instead of File objects
}

export interface CountryVisaData {
  count: number;
  applications: VisaApplication[];
}

export interface CountryFormData {
  hasVisaHistory: boolean | null;
  applications: VisaApplication[];
}

export interface VisaHistoryFormData {
  hasVisaHistory: boolean;
  countries: Country[];
  applications: Partial<Record<Country, CountryVisaData>>; // Use Partial to allow empty object
}

export interface ValidationErrors {
  [key: string]: string;
}

export interface CountryInfo {
  code: string;
  name: string;
  flag: string;
  visaTypes: string[];
}

export const COUNTRY_PRIORITY: Country[] = ['Canada', 'USA', 'UK', 'Australia', 'New Zealand', 'Other'];

export const COUNTRY_INFO: Record<Country, CountryInfo> = {
  'Canada': {
    code: 'CA',
    name: 'Canada',
    flag: '🇨🇦',
    visaTypes: ['Study Permit', 'Work Permit', 'Visitor Visa', 'PR Application', 'Express Entry', 'PNP', 'Other']
  },
  'USA': {
    code: 'US',
    name: 'USA',
    flag: '🇺🇸',
    visaTypes: ['F1 Student', 'H1B Work', 'B1/B2 Visitor', 'Green Card', 'Other']
  },
  'UK': {
    code: 'GB',
    name: 'UK',
    flag: '🇬🇧',
    visaTypes: ['Student Visa', 'Work Visa', 'Visitor Visa', 'Settlement Visa', 'Other']
  },
  'Australia': {
    code: 'AU',
    name: 'Australia',
    flag: '🇦🇺',
    visaTypes: ['Student Visa', 'Work Visa', 'Visitor Visa', 'PR Visa', 'Other']
  },
  'New Zealand': {
    code: 'NZ',
    name: 'New Zealand',
    flag: '🇳🇿',
    visaTypes: ['Student Visa', 'Work Visa', 'Visitor Visa', 'Residence Visa', 'Other']
  },
  'Other': {
    code: 'OTHER',
    name: 'Other',
    flag: '🌍',
    visaTypes: ['Study Visa', 'Work Visa', 'Visitor Visa', 'PR Visa', 'Other']
  }
};

export const REJECTION_REASONS = [
  'Insufficient financial documentation',
  'Incomplete application',
  'Medical inadmissibility',
  'Criminal inadmissibility',
  'Misrepresentation',
  'Ineligible program',
  'Other'
];
