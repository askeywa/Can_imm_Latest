import React from 'react';

interface CanadaOnlyLiteProps {
  className?: string;
}

export const CanadaOnlyLite: React.FC<CanadaOnlyLiteProps> = ({ className = '' }) => {
  return (
    <div className={`w-full ${className}`}>
      <div className="bg-white rounded-lg border p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-2">Visa New (Canada Only)</h3>
        <p className="text-sm text-gray-600">Independent UI and data. Temporary lite component to unblock build.</p>
      </div>
    </div>
  );
};

export default CanadaOnlyLite;


