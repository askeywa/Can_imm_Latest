/**
 * Reusable Form Radio Group Component
 * Provides consistent styling for radio button groups with proper accessibility
 */

import React from 'react';

interface RadioOption {
  value: string | boolean;
  label: string;
  disabled?: boolean;
}

interface FormRadioGroupProps {
  legend: string;
  name: string;
  value: string | boolean;
  onChange: (value: string | boolean) => void;
  options: RadioOption[];
  required?: boolean;
  error?: string;
  className?: string;
  inline?: boolean;
}

export const FormRadioGroup = React.memo<FormRadioGroupProps>(({ 
  legend, 
  name, 
  value, 
  onChange, 
  options,
  required = false, 
  error,
  className = '',
  inline = true
}) => (
  <fieldset className={className}>
    <legend className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
      {required && <span className="text-red-500">*</span>} {legend}
    </legend>
    <div className={`flex ${inline ? 'gap-6' : 'flex-col gap-2'}`}>
      {options.map((option, index) => (
        <label key={index} className="flex items-center">
          <input
            type="radio"
            name={name}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            disabled={option.disabled}
            className="mr-2 text-primary-600 focus:ring-primary-500"
            aria-label={option.label}
          />
          <span className="text-sm text-gray-700 dark:text-gray-300">
            {option.label}
          </span>
        </label>
      ))}
    </div>
    {error && (
      <p className="text-xs text-red-500 mt-1">{error}</p>
    )}
  </fieldset>
));

FormRadioGroup.displayName = 'FormRadioGroup';
