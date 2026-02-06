/**
 * Country Tabs Component
 * Displays countries as tabs instead of selectable cards
 */

import React from 'react';
import { COUNTRY_INFO, COUNTRY_PRIORITY, Country } from '../../types/visa-history.types';

interface CountryTabsProps {
  selectedCountry: Country;
  onCountryChange: (country: Country) => void;
  className?: string;
}

export const CountryTabs: React.FC<CountryTabsProps> = ({
  selectedCountry,
  onCountryChange,
  className = ''
}) => {
  return (
    <div className={`space-y-6 ${className}`}>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">
          Select Country
        </h3>
        <p className="text-sm text-gray-600">
          Choose the country for which you want to add visa information
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8 overflow-x-auto">
          {COUNTRY_PRIORITY.map((country) => {
            const countryInfo = COUNTRY_INFO[country];
            const isSelected = selectedCountry === country;
            
            return (
              <button
                key={country}
                onClick={() => onCountryChange(country)}
                className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors duration-200 ${
                  isSelected
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="text-lg">{countryInfo.flag}</span>
                <span>{countryInfo.name}</span>
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                  {countryInfo.visaTypes.length}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Selected Country Info */}
      {selectedCountry && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <span className="text-2xl">{COUNTRY_INFO[selectedCountry].flag}</span>
            <div>
              <h4 className="text-sm font-medium text-blue-800">
                {COUNTRY_INFO[selectedCountry].name} Selected
              </h4>
              <p className="text-xs text-blue-600">
                {COUNTRY_INFO[selectedCountry].visaTypes.length} visa types available
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CountryTabs;
