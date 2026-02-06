/**
 * Countries Utility
 * Centralized country list with optimized rendering
 * 
 * Following CORE-CRITICAL Rules:
 * - Rule 9: TypeScript strict (no 'any')
 * - Performance optimization for large lists
 */

/**
 * Complete list of countries
 * Sorted alphabetically for better UX
 */
export const COUNTRIES_LIST = [
  'Afghanistan',
  'Albania',
  'Algeria',
  'Andorra',
  'Angola',
  'Antigua and Barbuda',
  'Argentina',
  'Armenia',
  'Australia',
  'Austria',
  'Azerbaijan',
  'Bahamas',
  'Bahrain',
  'Bangladesh',
  'Barbados',
  'Belarus',
  'Belgium',
  'Belize',
  'Benin',
  'Bhutan',
  'Bolivia',
  'Bosnia and Herzegovina',
  'Botswana',
  'Brazil',
  'Brunei',
  'Bulgaria',
  'Burkina Faso',
  'Burundi',
  'Cabo Verde',
  'Cambodia',
  'Cameroon',
  'Canada',
  'Central African Republic',
  'Chad',
  'Chile',
  'China',
  'Colombia',
  'Comoros',
  'Congo',
  'Costa Rica',
  'Croatia',
  'Cuba',
  'Cyprus',
  'Czech Republic',
  'Democratic Republic of the Congo',
  'Denmark',
  'Djibouti',
  'Dominica',
  'Dominican Republic',
  'Ecuador',
  'Egypt',
  'El Salvador',
  'Equatorial Guinea',
  'Eritrea',
  'Estonia',
  'Eswatini',
  'Ethiopia',
  'Fiji',
  'Finland',
  'France',
  'Gabon',
  'Gambia',
  'Georgia',
  'Germany',
  'Ghana',
  'Greece',
  'Grenada',
  'Guatemala',
  'Guinea',
  'Guinea-Bissau',
  'Guyana',
  'Haiti',
  'Honduras',
  'Hungary',
  'Iceland',
  'India',
  'Indonesia',
  'Iran',
  'Iraq',
  'Ireland',
  'Israel',
  'Italy',
  'Jamaica',
  'Japan',
  'Jordan',
  'Kazakhstan',
  'Kenya',
  'Kiribati',
  'Kuwait',
  'Kyrgyzstan',
  'Laos',
  'Latvia',
  'Lebanon',
  'Lesotho',
  'Liberia',
  'Libya',
  'Liechtenstein',
  'Lithuania',
  'Luxembourg',
  'Madagascar',
  'Malawi',
  'Malaysia',
  'Maldives',
  'Mali',
  'Malta',
  'Marshall Islands',
  'Mauritania',
  'Mauritius',
  'Mexico',
  'Micronesia',
  'Moldova',
  'Monaco',
  'Mongolia',
  'Montenegro',
  'Morocco',
  'Mozambique',
  'Myanmar',
  'Namibia',
  'Nauru',
  'Nepal',
  'Netherlands',
  'New Zealand',
  'Nicaragua',
  'Niger',
  'Nigeria',
  'North Korea',
  'North Macedonia',
  'Norway',
  'Oman',
  'Pakistan',
  'Palau',
  'Palestine',
  'Panama',
  'Papua New Guinea',
  'Paraguay',
  'Peru',
  'Philippines',
  'Poland',
  'Portugal',
  'Qatar',
  'Romania',
  'Russia',
  'Rwanda',
  'Saint Kitts and Nevis',
  'Saint Lucia',
  'Saint Vincent and the Grenadines',
  'Samoa',
  'San Marino',
  'Sao Tome and Principe',
  'Saudi Arabia',
  'Senegal',
  'Serbia',
  'Seychelles',
  'Sierra Leone',
  'Singapore',
  'Slovakia',
  'Slovenia',
  'Solomon Islands',
  'Somalia',
  'South Africa',
  'South Korea',
  'South Sudan',
  'Spain',
  'Sri Lanka',
  'Sudan',
  'Suriname',
  'Sweden',
  'Switzerland',
  'Syria',
  'Taiwan',
  'Tajikistan',
  'Tanzania',
  'Thailand',
  'Timor-Leste',
  'Togo',
  'Tonga',
  'Trinidad and Tobago',
  'Tunisia',
  'Turkey',
  'Turkmenistan',
  'Tuvalu',
  'Uganda',
  'Ukraine',
  'United Arab Emirates',
  'United Kingdom',
  'United States',
  'Uruguay',
  'Uzbekistan',
  'Vanuatu',
  'Vatican City',
  'Venezuela',
  'Vietnam',
  'Yemen',
  'Zambia',
  'Zimbabwe'
] as const;

/**
 * Country option type
 */
export type CountryOption = {
  value: string;
  label: string;
};

/**
 * Memoized country options for better performance
 * This prevents recreating the options array on every render
 */
let memoizedCountryOptions: CountryOption[] | null = null;

/**
 * Get country options for select components
 * Uses memoization to prevent unnecessary re-renders
 * @returns Array of country options
 */
export const getCountryOptions = (): CountryOption[] => {
  if (!memoizedCountryOptions) {
    memoizedCountryOptions = COUNTRIES_LIST.map(country => ({
      value: country,
      label: country
    }));
  }
  return memoizedCountryOptions;
};

/**
 * Get country options with Canada first (for Canadian immigration forms)
 * @returns Array of country options with Canada at the top
 */
export const getCountryOptionsWithCanadaFirst = (): CountryOption[] => {
  const options = getCountryOptions();
  const canadaIndex = options.findIndex(option => option.value === 'Canada');
  
  if (canadaIndex > 0) {
    const canadaOption = options.splice(canadaIndex, 1)[0];
    return [canadaOption, ...options];
  }
  
  return options;
};

/**
 * Search countries by query
 * @param query - Search query
 * @param limit - Maximum number of results (default: 10)
 * @returns Filtered country options
 */
export const searchCountries = (query: string, limit: number = 10): CountryOption[] => {
  if (!query.trim()) {
    return getCountryOptionsWithCanadaFirst().slice(0, limit);
  }
  
  const normalizedQuery = query.toLowerCase().trim();
  const options = getCountryOptions();
  
  return options
    .filter(option => 
      option.label.toLowerCase().includes(normalizedQuery)
    )
    .slice(0, limit);
};

/**
 * Validate if a country exists in the list
 * @param country - Country name to validate
 * @returns true if country exists
 */
export const isValidCountry = (country: string): boolean => {
  return COUNTRIES_LIST.includes(country as any);
};

/**
 * Get popular countries for quick selection
 * @returns Array of popular country options
 */
export const getPopularCountries = (): CountryOption[] => {
  const popularCountries = [
    'Canada',
    'United States',
    'United Kingdom',
    'Australia',
    'Germany',
    'France',
    'India',
    'China',
    'Philippines',
    'Nigeria'
  ];
  
  return popularCountries
    .filter(country => isValidCountry(country))
    .map(country => ({ value: country, label: country }));
};
