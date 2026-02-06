/**
 * API Client Service - FIXED VERSION
 * Properly handles FormData without corruption
 */

import { ApiResponse } from '../types/api.types';
import { rateLimiter } from './rate-limiter.service';

interface ApiClientConfig {
  baseURL: string;
  timeout: number;
  tenantId: string | null;
  token: string | null;
  userType: 'super_admin' | 'tenant_admin' | 'team_member' | 'client' | null;
}

interface RequestOptions extends Omit<RequestInit, 'signal'> {
  skipAuth?: boolean;
  skipTenant?: boolean;
  timeout?: number;
}

class ApiClient {
  private config: ApiClientConfig = {
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1',
    timeout: 30000,
    tenantId: null,
    token: null,
    userType: null
  };

  // Request deduplication - prevents multiple identical requests
  // KEY FIX: Use WeakMap for FormData to avoid stringifying it
  private pendingRequests = new Map<string, Promise<ApiResponse<unknown>>>();

  setToken(token: string | null): void {
    this.config.token = token;
  }

  setTenantId(tenantId: string | null): void {
    this.config.tenantId = tenantId;
  }

  setUserType(userType: 'super_admin' | 'tenant_admin' | 'team_member' | 'client' | null): void {
    this.config.userType = userType;
  }

  setUserContext(token: string | null, tenantId: string | null, userType: 'super_admin' | 'tenant_admin' | 'team_member' | 'client' | null): void {
    this.config.token = token;
    this.config.tenantId = tenantId;
    this.config.userType = userType;
  }

  /**
   * Build request headers
   * KEY FIX: Don't set Content-Type for FormData
   */
  private async buildHeaders(options?: RequestOptions): Promise<Record<string, string>> {
    const headers: Record<string, string> = {};
    
    // KEY FIX: Only set Content-Type for non-FormData requests
    if (options?.body && !(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    // Add auth token
    if (!options?.skipAuth) {
      let token = this.config.token;
      
      if (!token) {
        try {
          token = localStorage.getItem('auth_token');
          if (token) {
            this.config.token = token;
            console.log('🔐 Token loaded from localStorage:', {
              hasToken: !!token,
              tokenLength: token?.length || 0,
              tokenStart: token?.substring(0, 20) + '...'
            });
          } else {
            console.log('⚠️ No token found in localStorage');
          }
        } catch (error) {
          console.error('❌ Error loading token from localStorage:', error);
        }
      }
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
        console.log('🔐 Authorization header set:', `Bearer ${token.substring(0, 20)}...`);
      } else {
        console.log('⚠️ No token available for authorization');
      }
    }

    // Add view-as headers for Super Admin
    const viewAsMode = sessionStorage.getItem('viewAsMode');
    if (viewAsMode === 'true' && this.config.userType === 'super_admin') {
      const viewAsUserId = sessionStorage.getItem('viewingUserId');
      const viewAsUserType = sessionStorage.getItem('viewingUserType');
      const viewAsTenantId = sessionStorage.getItem('viewingTenantId');

      if (viewAsUserId && viewAsUserType) {
        headers['X-View-As-User-Id'] = viewAsUserId;
        headers['X-View-As-User-Type'] = viewAsUserType;
        
        if (viewAsTenantId) {
          headers['X-View-As-Tenant-Id'] = viewAsTenantId;
          headers['X-Tenant-ID'] = viewAsTenantId;
        }
      }
    } else {
      // Add tenant ID for non-super-admin users
      if (this.config.tenantId && !options?.skipTenant) {
        headers['X-Tenant-ID'] = this.config.tenantId;
      }
    }

    return headers;
  }

  /**
   * Create request key for deduplication
   * KEY FIX: Handle FormData specially to avoid corruption
   */
  private createRequestKey(endpoint: string, options?: RequestOptions): string {
    const method = options?.method || 'GET';
    
    // KEY FIX: For FormData, use a timestamp-based key to prevent deduplication
    // File uploads should never be deduplicated as each upload is unique
    if (options?.body instanceof FormData) {
      return `${method}:${endpoint}:FormData:${Date.now()}`;
    }
    
    // KEY FIX: For logout and other state-changing operations without body,
    // use timestamp to prevent deduplication (each logout should be unique)
    if (endpoint.includes('/auth/logout') || endpoint.includes('/logout')) {
      return `${method}:${endpoint}:${Date.now()}`;
    }
    
    // For other requests, use body content for deduplication
    const bodyKey = options?.body ? JSON.stringify(options.body) : '';
    return `${method}:${endpoint}:${bodyKey}`;
  }

  /**
   * Make HTTP request
   */
  async request<T>(
    endpoint: string,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    // Check rate limiting
    const rateLimitStatus = rateLimiter.getStatus(endpoint);
    if (!rateLimitStatus.allowed) {
      return {
        success: false,
        error: {
          code: 'RATE_LIMITED',
          message: `Too many requests. Please wait ${Math.ceil(rateLimitStatus.resetTime / 1000)} seconds.`,
        },
      };
    }
    
    // Create request key
    const requestKey = this.createRequestKey(endpoint, options);
    
    // Return existing promise if request is in-flight (skip for FormData)
    if (this.pendingRequests.has(requestKey) && !(options?.body instanceof FormData)) {
      console.log('🔄 Returning cached request for:', requestKey);
      return this.pendingRequests.get(requestKey)! as Promise<ApiResponse<T>>;
    }

    // Create AbortController for timeout
    const controller = new AbortController();
    const timeout = options?.timeout || this.config.timeout;
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const requestPromise = (async () => {
      try {
        const fullUrl = `${this.config.baseURL}${endpoint}`;
        
        const response = await fetch(fullUrl, {
          method: options?.method,
          body: options?.body,
          headers: {
            ...(await this.buildHeaders(options)),
            ...options?.headers,
          },
          signal: controller.signal,
        });

        let data;
        try {
          data = await response.json();
        } catch (parseError) {
          clearTimeout(timeoutId);
          return {
            success: false,
            error: {
              code: 'PARSE_ERROR',
              message: 'Invalid response from server',
            },
          };
        }

        clearTimeout(timeoutId);

        if (!response.ok) {
          const error = data.error && typeof data.error === 'object' && 'code' in data.error
            ? data.error
            : { code: 'REQUEST_FAILED', message: 'Request failed' };
          
          return {
            success: false,
            error,
          };
        }

        return data;
      } catch (error) {
        clearTimeout(timeoutId);

        if (error instanceof Error && error.name === 'AbortError') {
          return {
            success: false,
            error: {
              code: 'TIMEOUT',
              message: 'Request timed out. Please try again.',
            },
          };
        }

        return {
          success: false,
          error: {
            code: 'NETWORK_ERROR',
            message: error instanceof Error ? error.message : 'Network error occurred',
          },
        };
      } finally {
        this.pendingRequests.delete(requestKey);
      }
    })();

    // Store the promise (except for FormData uploads which shouldn't be deduplicated)
    if (!(options?.body instanceof FormData)) {
      this.pendingRequests.set(requestKey, requestPromise);
    }
    
    return requestPromise as Promise<ApiResponse<T>>;
  }

  async get<T>(endpoint: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  async post<T>(endpoint: string, body?: unknown, options?: RequestOptions): Promise<ApiResponse<T>> {
    // KEY FIX: Don't stringify FormData
    const requestBody = body instanceof FormData ? body : (body ? JSON.stringify(body) : undefined);
    
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: requestBody,
    });
  }

  async put<T>(endpoint: string, body?: unknown, options?: RequestOptions): Promise<ApiResponse<T>> {
    const requestBody = body instanceof FormData ? body : (body ? JSON.stringify(body) : undefined);
    
    return this.request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: requestBody,
    });
  }

  async patch<T>(endpoint: string, body?: unknown, options?: RequestOptions): Promise<ApiResponse<T>> {
    const requestBody = body instanceof FormData ? body : (body ? JSON.stringify(body) : undefined);
    
    return this.request<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: requestBody,
    });
  }

  async delete<T>(endpoint: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'DELETE',
    });
  }
}

export const apiClient = new ApiClient();