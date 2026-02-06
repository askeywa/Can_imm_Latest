/**
 * Date utility functions for consistent date handling across the application
 */

/**
 * Formats a date string for HTML date input (YYYY-MM-DD format)
 * @param dateString - Date string to format
 * @returns Formatted date string or empty string if invalid
 */
export const formatDateForInput = (dateString: string | null | undefined): string => {
  if (!dateString) return '';
  
  // Handle common invalid date patterns
  if (dateString.includes('200000') || dateString.includes('0000')) {
    console.warn('Invalid date pattern detected:', dateString);
    return '';
  }
  
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      console.warn('Invalid date conversion:', dateString);
      return '';
    }
    
    // Check for reasonable date range (1900-2100)
    const year = date.getFullYear();
    if (year < 1900 || year > 2100) {
      console.warn('Date out of reasonable range:', dateString, 'Year:', year);
      return '';
    }
    
    // Validate input matches parsed output to detect overflow
    const formatted = date.toISOString().split('T')[0];
    if (dateString.length >= 10) {
      const [inputYear, inputMonth, inputDay] = dateString.substring(0, 10).split('-').map(Number);
      const [outputYear, outputMonth, outputDay] = formatted.split('-').map(Number);
      
      if (inputYear !== outputYear || inputMonth !== outputMonth || inputDay !== outputDay) {
        console.warn('Date overflow detected:', dateString, '→', formatted);
        return '';
      }
    }
    
    return formatted; // Returns YYYY-MM-DD format
  } catch (error) {
    console.error('Error formatting date:', error, 'Input:', dateString);
    return '';
  }
};

/**
 * Formats a date for display purposes (MM/DD/YYYY format)
 * @param dateString - Date string to format
 * @returns Formatted date string or empty string if invalid
 */
export const formatDateForDisplay = (dateString: string | null | undefined): string => {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  } catch (error) {
    console.error('Error formatting date for display:', error);
    return '';
  }
};

/**
 * Validates if a date string is valid
 * @param dateString - Date string to validate
 * @returns True if valid, false otherwise
 */
export const isValidDate = (dateString: string): boolean => {
  if (!dateString) return false;
  const date = new Date(dateString);
  return !isNaN(date.getTime());
};

/**
 * Gets current date in YYYY-MM-DD format
 * @returns Current date string
 */
export const getCurrentDate = (): string => {
  return new Date().toISOString().split('T')[0];
};

/**
 * Converts date input value to ISO string for API
 * @param dateInputValue - Date input value (YYYY-MM-DD)
 * @returns ISO date string or empty string if invalid
 */
export const dateInputToISO = (dateInputValue: string): string => {
  if (!dateInputValue) return '';
  try {
    const date = new Date(dateInputValue);
    if (isNaN(date.getTime())) return '';
    return date.toISOString();
  } catch (error) {
    console.error('Error converting date input to ISO:', error);
    return '';
  }
};
