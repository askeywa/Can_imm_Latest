/**
 * Country Selection Component
 * Allows users to select countries for visa history
 */

import React from 'react';
import { COUNTRY_INFO, COUNTRY_PRIORITY, Country } from '../../types/visa-history.types';

interface CountrySelectionProps {
  selectedCountries: Country[];
  onCountriesChange: (countries: Country[]) => void;
  className?: string;
}

export const CountrySelection: React.FC<CountrySelectionProps> = ({
  selectedCountries,
  onCountriesChange,
  className = ''
}) => {
  const handleCountryToggle = (country: Country) => {
    if (selectedCountries.includes(country)) {
      onCountriesChange(selectedCountries.filter(c => c !== country));
    } else {
      // Add country in priority order
      const newCountries = [...selectedCountries, country];
      newCountries.sort((a, b) => 
        COUNTRY_PRIORITY.indexOf(a) - COUNTRY_PRIORITY.indexOf(b)
      );
      onCountriesChange(newCountries);
    }
  };

  return (
    <div className={`space-y-8 ${className}`}>
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">
          Select Countries
        </h3>
        <p className="text-sm text-gray-600">
          Choose all countries where you have applied for visas (in priority order)
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
        {COUNTRY_PRIORITY.map(country => {
          const countryInfo = COUNTRY_INFO[country];
          const isSelected = selectedCountries.includes(country);
          
          return (
            <div
              key={country}
              className={`relative border-2 rounded-lg p-8 cursor-pointer transition-all duration-200 ${
                isSelected
                  ? 'border-blue-500 bg-blue-50 shadow-md'
                  : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
              }`}
              onClick={() => handleCountryToggle(country)}
            >
              <div className="flex items-center space-x-6">
                <div className="text-2xl">{countryInfo.flag}</div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{countryInfo.name}</h4>
                  <p className="text-xs text-gray-500">
                    {countryInfo.visaTypes.length} visa types
                  </p>
                </div>
                <div className="flex-shrink-0">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => {}} // Handled by parent div click
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {selectedCountries.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-6">
          <h4 className="text-sm font-medium text-blue-800 mb-2">
            Selected Countries ({selectedCountries.length})
          </h4>
          <div className="flex flex-wrap gap-2">
            {selectedCountries.map((country, index) => (
              <span
                key={country}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
              >
                <span className="mr-1">{COUNTRY_INFO[country].flag}</span>
                {country}
                <span className="ml-1 text-blue-600">#{index + 1}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CountrySelection;
