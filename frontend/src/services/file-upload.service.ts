/**
 * File Upload Service - FIXED VERSION
 * Handles file uploads to the backend
 */

import { apiClient } from './api-client';

export interface UploadedFile {
  url: string;
  filename: string;
  originalName: string;
  displayName?: string;
  size: number;
  mimeType: string;
}

export interface FileUploadResponse {
  success: boolean;
  data?: UploadedFile;
  error?: {
    code: string;
    message: string;
  };
}

export interface MultipleFileUploadResponse {
  success: boolean;
  data?: UploadedFile[];
  error?: {
    code: string;
    message: string;
  };
}

class FileUploadService {
  private baseUrl = '/upload';

  /**
   * Get auth token from localStorage with multiple fallback strategies
   */
  private getAuthToken(): string | null {
    try {
      // Try different possible token storage keys
      const possibleKeys = ['auth_token', 'token', 'authToken', 'jwt', 'accessToken'];
      
      for (const key of possibleKeys) {
        const token = localStorage.getItem(key);
        if (token && token !== 'null' && token !== 'undefined') {
          console.log(`✅ Found auth token in localStorage key: ${key}`);
          return token;
        }
      }
      
      // Check sessionStorage as fallback
      for (const key of possibleKeys) {
        const token = sessionStorage.getItem(key);
        if (token && token !== 'null' && token !== 'undefined') {
          console.log(`✅ Found auth token in sessionStorage key: ${key}`);
          return token;
        }
      }
      
      console.error('❌ No auth token found in localStorage or sessionStorage');
      console.log('Available localStorage keys:', Object.keys(localStorage));
      console.log('Available sessionStorage keys:', Object.keys(sessionStorage));
      
      return null;
    } catch (error) {
      console.error('Error reading auth token:', error);
      return null;
    }
  }

  /**
   * Get tenant ID from localStorage
   */
  private getTenantId(): string | null {
    try {
      const possibleKeys = ['tenant_id', 'tenantId', 'tenant'];
      
      for (const key of possibleKeys) {
        const tenantId = localStorage.getItem(key);
        if (tenantId && tenantId !== 'null' && tenantId !== 'undefined') {
          return tenantId;
        }
      }
      
      return null;
    } catch (error) {
      console.error('Error reading tenant ID:', error);
      return null;
    }
  }

  /**
   * Upload multiple files using direct fetch (bypasses apiClient to avoid FormData corruption)
   */
  async uploadMultipleFiles(files: File[], context?: {
    country?: string;
    applicationIndex?: number;
    status?: string;
    visaType?: string;
  }): Promise<UploadedFile[]> {
    console.log('FileUploadService: Starting upload of', files.length, 'files');
    
    // Validate files before upload
    const maxSize = 10 * 1024 * 1024; // 10MB
    for (const file of files) {
      if (file.size > maxSize) {
        throw new Error(`File ${file.name} exceeds 10MB limit`);
      }
    }

    if (files.length > 5) {
      throw new Error('Maximum 5 files allowed per upload');
    }
    
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
      console.log(`Adding file: ${file.name} (${file.size} bytes)`);
    });
    
    // Add context information for better file naming
    if (context) {
      if (context.country) formData.append('country', context.country);
      if (context.applicationIndex !== undefined) formData.append('applicationIndex', context.applicationIndex.toString());
      if (context.status) formData.append('status', context.status);
      if (context.visaType) formData.append('visaType', context.visaType);
    }
    
    // Get authentication details
    const authToken = this.getAuthToken();
    const tenantId = this.getTenantId();
    
    if (!authToken) {
      throw new Error('Authentication required. Please log in again.');
    }
    
    console.log('Auth token present:', !!authToken);
    console.log('Tenant ID:', tenantId || 'None');
    
    // Build full URL
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';
    const fullUrl = `${baseUrl}${this.baseUrl}/multiple`;
    
    console.log('Uploading to:', fullUrl);
    
    try {
      const headers: Record<string, string> = {
        'Authorization': `Bearer ${authToken}`,
      };
      
      if (tenantId) {
        headers['X-Tenant-ID'] = tenantId;
      }
      
      // DO NOT set Content-Type - let browser set it with boundary
      console.log('Request headers:', headers);
      
      const response = await fetch(fullUrl, {
        method: 'POST',
        body: formData,
        headers: headers,
      });
      
      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));
      
      const data = await response.json();
      console.log('Response data:', data);
      
      if (!response.ok) {
        throw new Error(data.error?.message || `Upload failed: ${response.status}`);
      }
      
      if (!data.success || !data.data) {
        throw new Error(data.error?.message || 'Upload failed');
      }
      
      console.log('✅ Upload successful:', data.data.length, 'files');
      return data.data;
      
    } catch (error) {
      console.error('Upload error:', error);
      
      if (error instanceof Error) {
        if (error.message.includes('401') || error.message.includes('Unauthorized')) {
          throw new Error('Authentication failed. Please log in again.');
        }
        if (error.message.includes('403') || error.message.includes('Forbidden')) {
          throw new Error('You do not have permission to upload files.');
        }
        if (error.message.includes('413') || error.message.includes('too large')) {
          throw new Error('One or more files are too large. Maximum size is 10MB per file.');
        }
      }
      
      throw error;
    }
  }

  /**
   * Upload a single file
   */
  async uploadFile(file: File, context?: {
    country?: string;
    applicationIndex?: number;
    status?: string;
    visaType?: string;
  }): Promise<UploadedFile> {
    const result = await this.uploadMultipleFiles([file], context);
    return result[0];
  }

  /**
   * Delete a file
   */
  async deleteFile(fileUrl: string): Promise<void> {
    const response = await apiClient.request(this.baseUrl, {
      method: 'DELETE',
      body: JSON.stringify({ url: fileUrl }),
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!response.success) {
      throw new Error(response.error?.message || 'File deletion failed');
    }
  }

  /**
   * Get full file URL
   */
  getFileUrl(relativeUrl: string): string {
    // If already a full URL, return as-is
    if (relativeUrl.startsWith('http://') || relativeUrl.startsWith('https://')) {
      return relativeUrl;
    }
    
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
    
    // Remove /api/v1 from baseUrl if present, as file URLs don't use it
    const cleanBaseUrl = baseUrl.replace(/\/api\/v\d+$/, '');
    
    // Ensure relativeUrl starts with /
    const cleanRelativeUrl = relativeUrl.startsWith('/') ? relativeUrl : `/${relativeUrl}`;
    
    return `${cleanBaseUrl}${cleanRelativeUrl}`;
  }
}

export const fileUploadService = new FileUploadService();