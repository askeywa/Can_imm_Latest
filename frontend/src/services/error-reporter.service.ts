/**
 * Error Reporting Service
 * Centralized error handling and reporting
 * 
 * Following CORE-CRITICAL Rules:
 * - Rule 1: No console.log (using proper error reporting)
 * - Rule 9: TypeScript strict (no 'any')
 */

/**
 * Error Reporter Class
 * Handles error logging and reporting to backend
 */
class ErrorReporter {
  /**
   * Report an error with context
   * @param error - The error to report
   * @param context - Additional context information
   */
  static report(error: Error, context: Record<string, unknown> = {}): void {
    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Error:', error.message, context);
      if (error.stack) {
        console.error('Stack trace:', error.stack);
      }
    }
    
    // Send to backend in production
    if (process.env.NODE_ENV === 'production') {
      this.sendToBackend(error, context);
    }
  }

  /**
   * Send error to backend for logging
   * @param error - The error to send
   * @param context - Additional context information
   */
  private static sendToBackend(error: Error, context: Record<string, unknown>): void {
    fetch('/errors/report', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('auth_token') || ''}`
      },
      body: JSON.stringify({
        message: error.message,
        stack: error.stack,
        context,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href
      })
    }).catch(() => {
      // Silently fail - don't break app if error reporting fails
    });
  }

  /**
   * Report API errors with request context
   * @param error - The error to report
   * @param endpoint - API endpoint that failed
   * @param method - HTTP method
   * @param status - HTTP status code
   */
  static reportApiError(
    error: Error, 
    endpoint: string, 
    method: string = 'GET',
    status?: number
  ): void {
    this.report(error, {
      type: 'API_ERROR',
      endpoint,
      method,
      status,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Report validation errors
   * @param error - The validation error
   * @param field - Field that failed validation
   * @param value - Value that failed validation
   */
  static reportValidationError(
    error: Error, 
    field: string, 
    value: unknown
  ): void {
    this.report(error, {
      type: 'VALIDATION_ERROR',
      field,
      value: typeof value === 'string' ? value.substring(0, 100) : value, // Truncate long strings
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Report component errors
   * @param error - The component error
   * @param component - Component name
   * @param props - Component props (sanitized)
   */
  static reportComponentError(
    error: Error, 
    component: string, 
    props: Record<string, unknown> = {}
  ): void {
    // Sanitize props to avoid logging sensitive data
    const sanitizedProps = this.sanitizeProps(props);
    
    this.report(error, {
      type: 'COMPONENT_ERROR',
      component,
      props: sanitizedProps,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Sanitize props to remove sensitive information
   * @param props - Props to sanitize
   * @returns Sanitized props
   */
  private static sanitizeProps(props: Record<string, unknown>): Record<string, unknown> {
    const sensitiveKeys = ['password', 'token', 'auth', 'secret', 'key'];
    const sanitized: Record<string, unknown> = {};
    
    for (const [key, value] of Object.entries(props)) {
      if (sensitiveKeys.some(sensitive => key.toLowerCase().includes(sensitive))) {
        sanitized[key] = '[REDACTED]';
      } else if (typeof value === 'string' && value.length > 100) {
        sanitized[key] = value.substring(0, 100) + '...';
      } else {
        sanitized[key] = value;
      }
    }
    
    return sanitized;
  }
}

export { ErrorReporter };
