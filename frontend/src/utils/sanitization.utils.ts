/**
 * Input Sanitization Utilities
 * Prevents XSS attacks by sanitizing user input
 */

import DOMPurify from 'dompurify';

/**
 * Sanitize text input to prevent XSS
 * Removes all HTML tags and keeps only plain text
 */
export const sanitizeText = (input: string): string => {
  if (!input || typeof input !== 'string') {
    return '';
  }

  return DOMPurify.sanitize(input, {
    ALLOWED_TAGS: [], // No HTML tags allowed
    ALLOWED_ATTR: [], // No attributes allowed
    KEEP_CONTENT: true // Keep the text content
  });
};

/**
 * Sanitize HTML input (for rich text editors)
 * Allows safe HTML tags only
 */
export const sanitizeHTML = (input: string): string => {
  if (!input || typeof input !== 'string') {
    return '';
  }

  return DOMPurify.sanitize(input, {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'ol', 'ul', 'li'],
    ALLOWED_ATTR: [],
    KEEP_CONTENT: true
  });
};

/**
 * Sanitize URL input
 * Validates and sanitizes URLs (including relative URLs)
 */
export const sanitizeURL = (input: string): string => {
  if (!input || typeof input !== 'string') {
    return '';
  }

  // Remove any potential script tags or dangerous protocols
  const sanitized = DOMPurify.sanitize(input, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
    KEEP_CONTENT: true
  });

  // Check for relative URLs (like /uploads/documents/file.pdf)
  if (sanitized.startsWith('/uploads/')) {
    // Prevent directory traversal
    if (sanitized.includes('..')) {
      return '';
    }
    return sanitized;
  }

  // Basic URL validation for absolute URLs
  try {
    const url = new URL(sanitized);
    // Only allow http and https protocols
    if (url.protocol === 'http:' || url.protocol === 'https:') {
      return sanitized;
    }
  } catch {
    // Invalid URL
  }

  return '';
};

/**
 * Sanitize file name
 * Removes dangerous characters from file names
 */
export const sanitizeFileName = (input: string): string => {
  if (!input || typeof input !== 'string') {
    return '';
  }

  // Remove dangerous characters and keep only safe ones
  return input
    .replace(/[<>:"/\\|?*]/g, '') // Remove dangerous characters
    .replace(/\.\./g, '') // Remove parent directory references
    .replace(/^\.+/, '') // Remove leading dots
    .trim()
    .substring(0, 255); // Limit length
};

/**
 * Sanitize notes field specifically
 * Used for visa application notes
 */
export const sanitizeNotes = (input: string): string => {
  if (!input || typeof input !== 'string') {
    return '';
  }

  // Remove all HTML and keep only plain text
  const sanitized = sanitizeText(input);
  
  // Limit length to prevent abuse
  return sanitized.substring(0, 1000);
};

/**
 * Sanitize UCI number
 * Only allow alphanumeric characters
 */
export const sanitizeUCINumber = (input: string): string => {
  if (!input || typeof input !== 'string') {
    return '';
  }

  // Only allow alphanumeric characters, convert to uppercase
  return input
    .replace(/[^A-Za-z0-9]/g, '')
    .toUpperCase()
    .substring(0, 20); // Limit length
};

/**
 * Sanitize application number
 * Allow alphanumeric and common separators
 */
export const sanitizeApplicationNumber = (input: string): string => {
  if (!input || typeof input !== 'string') {
    return '';
  }

  // Allow alphanumeric, hyphens, underscores, and dots
  return input
    .replace(/[^A-Za-z0-9\-_.]/g, '')
    .substring(0, 50); // Limit length
};

/**
 * Sanitize visa type
 * Only allow letters, numbers, spaces, and common punctuation
 */
export const sanitizeVisaType = (input: string): string => {
  if (!input || typeof input !== 'string') {
    return '';
  }

  return input
    .replace(/[<>:"/\\|?*]/g, '') // Remove dangerous characters
    .trim()
    .substring(0, 100); // Limit length
};

/**
 * Sanitize rejection reason
 * Similar to notes but shorter
 */
export const sanitizeRejectionReason = (input: string): string => {
  if (!input || typeof input !== 'string') {
    return '';
  }

  const sanitized = sanitizeText(input);
  return sanitized.substring(0, 500); // Limit length
};

/**
 * Sanitize all form data
 * Applies appropriate sanitization to each field
 */
export const sanitizeVisaApplicationData = (data: any): any => {
  if (!data || typeof data !== 'object') {
    return data;
  }

  const sanitized = { ...data };

  // Sanitize text fields
  if (sanitized.notes) {
    sanitized.notes = sanitizeNotes(sanitized.notes);
  }

  if (sanitized.uciNumber) {
    sanitized.uciNumber = sanitizeUCINumber(sanitized.uciNumber);
  }

  if (sanitized.applicationNumber) {
    sanitized.applicationNumber = sanitizeApplicationNumber(sanitized.applicationNumber);
  }

  if (sanitized.visaType) {
    sanitized.visaType = sanitizeVisaType(sanitized.visaType);
  }

  if (sanitized.rejectionReason) {
    sanitized.rejectionReason = sanitizeRejectionReason(sanitized.rejectionReason);
  }

  return sanitized;
};
