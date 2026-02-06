import validator from 'validator';

/**
 * Backend Sanitization Utilities
 * CRITICAL: Always sanitize user input on the backend
 */
export class SanitizationUtils {
  /**
   * Sanitize general string input
   */
  static sanitizeString(input: string, maxLength: number = 1000): string {
    if (!input || typeof input !== 'string') return '';
    
    // Remove low ASCII characters and control characters
    let sanitized = validator.stripLow(input, true);
    
    // Escape HTML entities
    sanitized = validator.escape(sanitized);
    
    // Trim whitespace
    sanitized = sanitized.trim();
    
    // Limit length
    return sanitized.substring(0, maxLength);
  }

  /**
   * Sanitize UCI number (uppercase alphanumeric only)
   */
  static sanitizeUCINumber(input: string): string {
    if (!input || typeof input !== 'string') return '';
    
    return input
      .replace(/[^A-Za-z0-9]/g, '') // Only alphanumeric
      .toUpperCase()
      .substring(0, 20);
  }

  /**
   * Sanitize application number (alphanumeric with separators)
   */
  static sanitizeApplicationNumber(input: string): string {
    if (!input || typeof input !== 'string') return '';
    
    return input
      .replace(/[^A-Za-z0-9\-_.]/g, '') // Allow alphanumeric and separators
      .substring(0, 50);
  }

  /**
   * Sanitize visa type
   */
  static sanitizeVisaType(input: string): string {
    if (!input || typeof input !== 'string') return '';
    
    return this.sanitizeString(input, 100);
  }

  /**
   * Sanitize notes field
   */
  static sanitizeNotes(input: string): string {
    if (!input || typeof input !== 'string') return '';
    
    return this.sanitizeString(input, 1000);
  }

  /**
   * Sanitize rejection reason
   */
  static sanitizeRejectionReason(input: string): string {
    if (!input || typeof input !== 'string') return '';
    
    return this.sanitizeString(input, 500);
  }

  /**
   * Sanitize file URL
   */
  static sanitizeFileUrl(input: string): string {
    if (!input || typeof input !== 'string') return '';
    
    // Remove any dangerous characters
    const sanitized = input.replace(/[<>:"|?*]/g, '');
    
    // Ensure it starts with /uploads/ or is a valid HTTP(S) URL
    if (sanitized.startsWith('/uploads/')) {
      // Prevent directory traversal
      if (sanitized.includes('..')) {
        return '';
      }
      return sanitized;
    }
    
    // Validate HTTP(S) URLs
    if (validator.isURL(sanitized, { protocols: ['http', 'https'], require_protocol: true })) {
      return sanitized;
    }
    
    return '';
  }

  /**
   * Sanitize entire visa application object
   */
  static sanitizeVisaApplication(app: any): any {
    if (!app || typeof app !== 'object') return app;
    
    return {
      ...app,
      uciNumber: app.uciNumber ? this.sanitizeUCINumber(app.uciNumber) : '',
      applicationNumber: app.applicationNumber ? this.sanitizeApplicationNumber(app.applicationNumber) : '',
      visaType: app.visaType ? this.sanitizeVisaType(app.visaType) : '',
      notes: app.notes ? this.sanitizeNotes(app.notes) : undefined,
      rejectionReason: app.rejectionReason ? this.sanitizeRejectionReason(app.rejectionReason) : undefined,
      documents: Array.isArray(app.documents) 
        ? app.documents.map((url: string) => this.sanitizeFileUrl(url)).filter(Boolean)
        : []
    };
  }

  /**
   * Sanitize entire visa history data
   */
  static sanitizeVisaHistoryData(data: any): any {
    if (!data || typeof data !== 'object') return data;
    
    const sanitized = { ...data };
    
    // Sanitize applications for each country
    if (sanitized.applications && typeof sanitized.applications === 'object') {
      Object.keys(sanitized.applications).forEach(country => {
        const countryData = sanitized.applications[country];
        
        if (countryData && countryData.applications && Array.isArray(countryData.applications)) {
          countryData.applications = countryData.applications.map(
            (app: any) => this.sanitizeVisaApplication(app)
          );
        }
      });
    }
    
    return sanitized;
  }
}
