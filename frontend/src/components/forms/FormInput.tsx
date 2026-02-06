/**
 * Reusable Form Input Component
 * Provides consistent styling and validation for all form inputs
 */

import React from 'react';

interface FormInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  type?: 'text' | 'date' | 'email' | 'tel' | 'number';
  placeholder?: string;
  error?: string;
  warning?: string | null;
  disabled?: boolean;
  className?: string;
  hint?: string;
}

export const FormInput = React.memo<FormInputProps>(({ 
  label, 
  value, 
  onChange, 
  required = false, 
  type = 'text',
  placeholder,
  error,
  warning,
  disabled = false,
  className = '',
  hint
}) => (
  <div className={className}>
    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
      {required && <span className="text-red-500">*</span>} {label}
    </label>
    {hint && (
      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{hint}</p>
    )}
    <input
      type={type}
      required={required}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
        error 
          ? 'border-red-500 focus:ring-red-500' 
          : 'border-gray-300 dark:border-gray-600 focus:border-primary-500'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      placeholder={placeholder}
    />
    {error && (
      <p className="text-xs text-red-500 mt-1">{error}</p>
    )}
    {warning && !error && (
      <p className="text-xs text-amber-600 mt-1">{warning}</p>
    )}
  </div>
));

FormInput.displayName = 'FormInput';
