/**
 * Reusable Form Select Component
 * Provides consistent styling for dropdown selects
 */

import React from 'react';

interface FormSelectProps {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  options: Array<{ value: string | number; label: string }>;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
}

export const FormSelect = React.memo<FormSelectProps>(({ 
  label, 
  value, 
  onChange, 
  options,
  required = false, 
  error,
  disabled = false,
  className = '',
  placeholder = 'Select an option'
}) => (
  <div className={className}>
    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
      {required && <span className="text-red-500">*</span>} {label}
    </label>
    <select
      required={required}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${
        error 
          ? 'border-red-500 focus:ring-red-500' 
          : 'border-gray-300 dark:border-gray-600 focus:border-primary-500'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value.toString()}>
          {option.label}
        </option>
      ))}
    </select>
    {error && (
      <p className="text-xs text-red-500 mt-1">{error}</p>
    )}
  </div>
));

FormSelect.displayName = 'FormSelect';
