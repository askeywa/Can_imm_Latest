/**
 * Visa History Service
 * Handles all visa history related API calls
 */

import { apiClient } from './api-client';
import { VisaHistoryFormData, VisaApplication } from '../types/visa-history.types';
import { rateLimiter } from './rate-limiter.service';

export interface VisaHistoryResponse {
  success: boolean;
  data?: VisaHistoryFormData;
  message?: string;
  error?: {
    code: string;
    message: string;
  };
}

export interface VisaHistoryListResponse {
  success: boolean;
  data?: VisaHistoryFormData[];
  message?: string;
}

class VisaHistoryService {
  private baseUrl = '/client/visa-history';

  /**
   * Get visa history for the current user
   */
  async getVisaHistory(): Promise<VisaHistoryFormData> {
    try {
      const response = await apiClient.get<VisaHistoryFormData>(this.baseUrl);
      
      // FIXED: apiClient returns {success, data, error} directly
      if (!response.success) {
        // Check for specific error codes
        if (response.error?.code === 'TOKEN_REQUIRED') {
          throw new Error('Authentication required. Please log in to access visa history.');
        }
        if (response.error?.code === 'UNAUTHORIZED') {
          throw new Error('You are not authorized to access visa history.');
        }
        throw new Error(response.error?.message || 'Failed to load visa history');
      }

      return response.data || {
        hasVisaHistory: false,
        countries: [],
        applications: {}
      };
    } catch (error) {
      console.error('Error loading visa history:', error);
      
      // Provide more specific error messages
      if (error instanceof Error) {
        if (error.message.includes('Authentication required')) {
          throw error; // Re-throw authentication errors as-is
        }
        if (error.message.includes('Network error') || error.message.includes('Failed to fetch')) {
          throw new Error('Unable to connect to server. Please check your internet connection.');
        }
        if (error.message.includes('timeout')) {
          throw new Error('Request timed out. Please try again.');
        }
      }
      
      throw new Error('Failed to load visa history. Please try again.');
    }
  }

  /**
   * Save visa history for the current user
   */
  async saveVisaHistory(data: VisaHistoryFormData): Promise<void> {
    try {
      const response = await apiClient.put<VisaHistoryFormData>(this.baseUrl, data);
      
      // FIXED: apiClient returns {success, data, error} directly
      if (!response.success) {
        // Check for specific error codes
        if (response.error?.code === 'TOKEN_REQUIRED') {
          throw new Error('Authentication required. Please log in to save visa history.');
        }
        if (response.error?.code === 'UNAUTHORIZED') {
          throw new Error('You are not authorized to save visa history.');
        }
        throw new Error(response.error?.message || 'Failed to save visa history');
      }
    } catch (error) {
      console.error('Error saving visa history:', error);
      
      // Provide more specific error messages
      if (error instanceof Error) {
        if (error.message.includes('Authentication required')) {
          throw error; // Re-throw authentication errors as-is
        }
        if (error.message.includes('Network error') || error.message.includes('Failed to fetch')) {
          throw new Error('Unable to connect to server. Please check your internet connection.');
        }
        if (error.message.includes('timeout')) {
          throw new Error('Request timed out. Please try again.');
        }
      }
      
      throw new Error('Failed to save visa history. Please try again.');
    }
  }

  /**
   * Save visa history as draft
   */
  async saveDraft(data: VisaHistoryFormData): Promise<void> {
    const endpoint = `${this.baseUrl}/draft`;
    
    // Check rate limit before making request
    if (!rateLimiter.canMakeRequest(endpoint, 30, 60000)) {
      const timeUntilReset = rateLimiter.getTimeUntilReset(endpoint, 60000);
      const secondsRemaining = Math.ceil(timeUntilReset / 1000);
      
      throw new Error(
        `Rate limit exceeded for draft auto-save. Try again in ${secondsRemaining} seconds.`
      );
    }

    try {
      const response = await apiClient.post<VisaHistoryFormData>(endpoint, data);
      
      // FIXED: apiClient returns {success, data, error} directly
      if (!response.success) {
        // Check for specific error codes
        if (response.error?.code === 'TOKEN_REQUIRED') {
          throw new Error('Authentication required. Please log in to save draft.');
        }
        if (response.error?.code === 'UNAUTHORIZED') {
          throw new Error('You are not authorized to save draft.');
        }
        // Check for rate limit error from backend
        if (response.error?.code === 'RATE_LIMITED') {
          rateLimiter.clearEndpoint(endpoint); // Reset local counter
          throw new Error('Rate limit exceeded. Please wait before trying again.');
        }
        throw new Error(response.error?.message || 'Failed to save draft');
      }
    } catch (error) {
      console.error('Error saving draft:', error);
      
      // Provide more specific error messages
      if (error instanceof Error) {
        if (error.message.includes('Rate limit exceeded')) {
          throw error; // Re-throw rate limit errors as-is
        }
        if (error.message.includes('Authentication required')) {
          throw error; // Re-throw authentication errors as-is
        }
        if (error.message.includes('Network error') || error.message.includes('Failed to fetch')) {
          throw new Error('Unable to connect to server. Please check your internet connection.');
        }
        if (error.message.includes('timeout')) {
          throw new Error('Request timed out. Please try again.');
        }
      }
      
      throw new Error('Failed to save draft. Please try again.');
    }
  }

  /**
   * Update existing visa history
   */
  async updateVisaHistory(data: VisaHistoryFormData): Promise<void> {
    try {
      const response = await apiClient.put<VisaHistoryFormData>(this.baseUrl, data);
      
      // FIXED: apiClient returns {success, data, error} directly
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to update visa history');
      }
    } catch (error) {
      console.error('Error updating visa history:', error);
      throw new Error('Failed to update visa history. Please try again.');
    }
  }

  /**
   * Delete visa history
   */
  async deleteVisaHistory(): Promise<void> {
    try {
      const response = await apiClient.delete<VisaHistoryFormData>(this.baseUrl);
      
      // FIXED: apiClient returns {success, data, error} directly
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to delete visa history');
      }
    } catch (error) {
      console.error('Error deleting visa history:', error);
      throw new Error('Failed to delete visa history. Please try again.');
    }
  }

  /**
   * Get all visa histories (for admin purposes)
   */
  async getAllVisaHistories(): Promise<VisaHistoryFormData[]> {
    try {
      const response = await apiClient.get<VisaHistoryFormData[]>(`${this.baseUrl}/all`);
      
      // FIXED: apiClient returns {success, data, error} directly
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to load visa histories');
      }

      return response.data || [];
    } catch (error) {
      console.error('Error loading visa histories:', error);
      throw new Error('Failed to load visa histories. Please try again.');
    }
  }

  /**
   * Get applications for a specific country
   */
  async getCountryApplications(country: string): Promise<VisaApplication[]> {
    try {
      // Debug authentication
      const token = localStorage.getItem('auth_token');
      const tenantId = localStorage.getItem('tenant_id');
      console.log(`🔐 Auth Debug for ${country}:`, {
        hasToken: !!token,
        tokenLength: token?.length || 0,
        tokenStart: token?.substring(0, 20) + '...',
        hasTenantId: !!tenantId,
        tenantId: tenantId
      });

      const url = `${this.baseUrl}/country/${country}?ts=${Date.now()}`;
      console.log(`🌐 API Call: GET ${url}`);
      const response = await apiClient.get<VisaApplication[]>(url);
      console.log(`📡 API Response for ${country}:`, response);
      
      if (!response.success) {
        if (response.error?.code === 'NOT_FOUND') {
          console.log(`📭 No applications found for ${country} (NOT_FOUND)`);
          return []; // No applications found for this country
        }
        console.error(`❌ API Error for ${country}:`, response.error);
        throw new Error(response.error?.message || 'Failed to load applications');
      }

      console.log(`✅ Successfully loaded ${response.data?.length || 0} applications for ${country}`);
      return response.data || [];
    } catch (error) {
      console.error(`❌ Error loading applications for ${country}:`, error);
      throw new Error(`Failed to load applications for ${country}. Please try again.`);
    }
  }

  /**
   * Clean application data to ensure it passes validation
   */
  private cleanApplicationData(application: VisaApplication): any {
    console.log('🧹 Cleaning application data:', {
      originalDocuments: application.documents,
      country: application.country
    });

    // Clean document URLs - convert relative URLs to full URLs
    const cleanDocuments = (application.documents || []).map(doc => {
      if (!doc || typeof doc !== 'string') {
        console.log('⚠️ Invalid document:', doc);
        return '';
      }
      
      // If it's already a full URL, return as-is
      if (doc.startsWith('http://') || doc.startsWith('https://')) {
        console.log('✅ Already full URL:', doc);
        return doc;
      }
      
      // If it's a relative URL starting with /uploads/, convert to full URL
      if (doc.startsWith('/uploads/')) {
        const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
        const fullUrl = `${baseUrl}${doc}`;
        console.log('🔄 Converted relative URL:', doc, '→', fullUrl);
        return fullUrl;
      }
      
      // If it's some other format, try to construct a valid URL
      if (doc.includes('/')) {
        const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
        const fullUrl = `${baseUrl}${doc.startsWith('/') ? '' : '/'}${doc}`;
        console.log('🔄 Constructed URL from path:', doc, '→', fullUrl);
        return fullUrl;
      }
      
      // If it's just a filename, construct the full path
      const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
      const fullUrl = `${baseUrl}/uploads/documents/${doc}`;
      console.log('🔄 Constructed URL from filename:', doc, '→', fullUrl);
      return fullUrl;
    }).filter(doc => doc && doc.length > 0); // Remove empty strings

    console.log('✅ Cleaned documents:', cleanDocuments);

    return {
      id: String(application.id || ''),
      country: application.country,
      uciNumber: application.uciNumber || '',
      applicationNumber: application.applicationNumber || '',
      visaType: application.visaType || '',
      applicationDate: application.applicationDate || '',
      status: application.status || '',
      decisionDate: application.decisionDate || '',
      expiryDate: application.expiryDate || '',
      rejectionReason: application.rejectionReason || '',
      notes: application.notes || '',
      additionalNotes: application.additionalNotes || '',
      documents: cleanDocuments
    };
  }


  /**
   * Save a single application for a specific country
   */
  async saveApplication(country: string, application: VisaApplication): Promise<VisaApplication> {
    try {
      // Clean the application data
      const cleanedApplication = this.cleanApplicationData(application);

      // Save directly to country-specific endpoint
      const response = await apiClient.post<VisaApplication>(`${this.baseUrl}/country/${country}/application`, cleanedApplication);
      
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to save application');
      }

      return response.data!;
    } catch (error) {
      console.error(`Error saving application for ${country}:`, error);
      throw new Error(`Failed to save application for ${country}. Please try again.`);
    }
  }

  /**
   * Update an existing application
   */
  async updateApplication(country: string, applicationId: string, application: VisaApplication): Promise<VisaApplication> {
    try {
      // Clean the application data
      const cleanedApplication = this.cleanApplicationData(application);

      // Update directly via country-specific endpoint
      const response = await apiClient.put<VisaApplication>(`${this.baseUrl}/country/${country}/application/${applicationId}`, cleanedApplication);
      
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to update application');
      }

      return response.data!;
    } catch (error) {
      console.error(`Error updating application ${applicationId} for ${country}:`, error);
      throw new Error(`Failed to update application for ${country}. Please try again.`);
    }
  }

  /**
   * Delete an application
   */
  async deleteApplication(country: string, applicationId: string): Promise<void> {
    try {
      console.log(`🗑️ API Call: DELETE ${this.baseUrl}/country/${country}/application/${applicationId}`);
      
      // Delete directly via country-specific endpoint
      const response = await apiClient.delete(`${this.baseUrl}/country/${country}/application/${applicationId}`);
      
      console.log(`📡 API Response for delete:`, response);
      
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to delete application');
      }
      
      console.log(`✅ Successfully deleted application ${applicationId} for ${country}`);
    } catch (error) {
      console.error(`❌ Error deleting application ${applicationId} for ${country}:`, error);
      throw new Error(`Failed to delete application for ${country}. Please try again.`);
    }
  }
}

export const visaHistoryService = new VisaHistoryService();
export default visaHistoryService;
