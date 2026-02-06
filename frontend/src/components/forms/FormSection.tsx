/**
 * Reusable Form Section Component
 * Provides consistent styling for form sections with icons and titles
 */

import React from 'react';

interface FormSectionProps {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  className?: string;
  required?: boolean;
}

export const FormSection = React.memo<FormSectionProps>(({ 
  title, 
  icon: Icon, 
  children, 
  className = '',
  required = false
}) => (
  <div className={`bg-gray-50 dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm ${className}`}>
    <div className="flex items-center mb-6">
      <div className="flex items-center justify-center w-10 h-10 bg-primary-100 dark:bg-primary-900 rounded-lg mr-3">
        <Icon className="w-5 h-5 text-primary-600 dark:text-primary-400" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
        {required && <span className="text-red-500">*</span>} {title}
      </h3>
    </div>
    <div className="space-y-4">
      {children}
    </div>
  </div>
));

FormSection.displayName = 'FormSection';
