/**
 * Rate Limiter Service
 * Client-side rate limiting to prevent API abuse
 * 
 * Following CORE-CRITICAL Rules:
 * - Rule 3: Defense in depth (client-side protection)
 * - Rule 9: TypeScript strict (no 'any')
 */

/**
 * Rate Limiter Class
 * Tracks request frequency per endpoint and blocks excessive requests
 */
class RateLimiter {
  private requests = new Map<string, number[]>();
  private readonly defaultLimit = 10; // requests
  private readonly defaultWindow = 60000; // per minute (60 seconds)
  
  // Special limits for auto-save endpoints
  private readonly autoSaveLimit = 30; // requests per minute for auto-save
  private readonly autoSaveWindow = 60000; // 1 minute
  
  /**
   * Check if a request can be made for the given endpoint
   * @param endpoint - API endpoint
   * @param limit - Maximum requests allowed (optional)
   * @param window - Time window in milliseconds (optional)
   * @returns true if request is allowed, false if rate limited
   */
  canMakeRequest(
    endpoint: string, 
    limit: number = this.defaultLimit, 
    window: number = this.defaultWindow
  ): boolean {
    // Use higher limits for auto-save endpoints
    if (endpoint.includes('/draft') || endpoint.includes('/visa-history')) {
      limit = this.autoSaveLimit;
      window = this.autoSaveWindow;
    }
    const now = Date.now();
    const requests = this.requests.get(endpoint) || [];
    
    // Remove old requests outside the time window
    const recentRequests = requests.filter(time => now - time < window);
    
    // Check if we've exceeded the limit
    if (recentRequests.length >= limit) {
      return false;
    }
    
    // Add current request timestamp
    recentRequests.push(now);
    this.requests.set(endpoint, recentRequests);
    
    return true;
  }
  
  /**
   * Get remaining requests for an endpoint
   * @param endpoint - API endpoint
   * @param limit - Maximum requests allowed (optional)
   * @param window - Time window in milliseconds (optional)
   * @returns Number of remaining requests
   */
  getRemainingRequests(
    endpoint: string, 
    limit: number = this.defaultLimit, 
    window: number = this.defaultWindow
  ): number {
    const now = Date.now();
    const requests = this.requests.get(endpoint) || [];
    const recentRequests = requests.filter(time => now - time < window);
    
    return Math.max(0, limit - recentRequests.length);
  }
  
  /**
   * Get time until next request is allowed
   * @param endpoint - API endpoint
   * @param window - Time window in milliseconds (optional)
   * @returns Time in milliseconds until next request is allowed, or 0 if allowed now
   */
  getTimeUntilReset(
    endpoint: string, 
    window: number = this.defaultWindow
  ): number {
    const now = Date.now();
    const requests = this.requests.get(endpoint) || [];
    const recentRequests = requests.filter(time => now - time < window);
    
    if (recentRequests.length === 0) {
      return 0;
    }
    
    const oldestRequest = Math.min(...recentRequests);
    const resetTime = oldestRequest + window;
    
    return Math.max(0, resetTime - now);
  }
  
  /**
   * Clear rate limit data for an endpoint
   * @param endpoint - API endpoint
   */
  clearEndpoint(endpoint: string): void {
    this.requests.delete(endpoint);
  }
  
  /**
   * Clear all rate limit data
   */
  clearAll(): void {
    this.requests.clear();
  }
  
  /**
   * Get rate limit status for an endpoint
   * @param endpoint - API endpoint
   * @param limit - Maximum requests allowed (optional)
   * @param window - Time window in milliseconds (optional)
   * @returns Rate limit status object
   */
  getStatus(
    endpoint: string, 
    limit: number = this.defaultLimit, 
    window: number = this.defaultWindow
  ): {
    allowed: boolean;
    remaining: number;
    resetTime: number;
    limit: number;
    window: number;
  } {
    const allowed = this.canMakeRequest(endpoint, limit, window);
    const remaining = this.getRemainingRequests(endpoint, limit, window);
    const resetTime = this.getTimeUntilReset(endpoint, window);
    
    return {
      allowed,
      remaining,
      resetTime,
      limit,
      window
    };
  }
}

// Create singleton instance
const rateLimiter = new RateLimiter();

export { rateLimiter, RateLimiter };
