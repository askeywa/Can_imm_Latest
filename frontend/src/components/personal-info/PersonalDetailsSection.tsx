/**
 * Personal Details Section Component
 * Handles basic personal information (name, sex, birth details, citizenship)
 */

import React from 'react';
import { UserIcon } from '@heroicons/react/24/outline';
import { FormSection } from '../forms/FormSection';
import { FormInput } from '../forms/FormInput';
import { FormSelect } from '../forms/FormSelect';
import { FormRadioGroup } from '../forms/FormRadioGroup';
import { PersonalInfo } from '../../hooks/usePersonalInfo';
// import { TypeSafeOnChange, NestedValidationErrors } from '../../types/form.types';

// Countries list for dropdowns
const COUNTRIES_LIST = [
  'Afghanistan', 'Albania', 'Algeria', 'Andorra', 'Angola', 'Antigua and Barbuda', 'Argentina', 'Armenia', 'Australia', 'Austria', 'Azerbaijan',
  'Bahamas', 'Bahrain', 'Bangladesh', 'Barbados', 'Belarus', 'Belgium', 'Belize', 'Benin', 'Bhutan', 'Bolivia', 'Bosnia and Herzegovina', 'Botswana', 'Brazil', 'Brunei', 'Bulgaria', 'Burkina Faso', 'Burundi',
  'Cabo Verde', 'Cambodia', 'Cameroon', 'Canada', 'Central African Republic', 'Chad', 'Chile', 'China', 'Colombia', 'Comoros', 'Congo', 'Costa Rica', 'Croatia', 'Cuba', 'Cyprus', 'Czech Republic',
  'Democratic Republic of the Congo', 'Denmark', 'Djibouti', 'Dominica', 'Dominican Republic',
  'Ecuador', 'Egypt', 'El Salvador', 'Equatorial Guinea', 'Eritrea', 'Estonia', 'Eswatini', 'Ethiopia',
  'Fiji', 'Finland', 'France',
  'Gabon', 'Gambia', 'Georgia', 'Germany', 'Ghana', 'Greece', 'Grenada', 'Guatemala', 'Guinea', 'Guinea-Bissau', 'Guyana',
  'Haiti', 'Honduras', 'Hungary',
  'Iceland', 'India', 'Indonesia', 'Iran', 'Iraq', 'Ireland', 'Israel', 'Italy', 'Ivory Coast',
  'Jamaica', 'Japan', 'Jordan',
  'Kazakhstan', 'Kenya', 'Kiribati', 'Kuwait', 'Kyrgyzstan',
  'Laos', 'Latvia', 'Lebanon', 'Lesotho', 'Liberia', 'Libya', 'Liechtenstein', 'Lithuania', 'Luxembourg',
  'Madagascar', 'Malawi', 'Malaysia', 'Maldives', 'Mali', 'Malta', 'Marshall Islands', 'Mauritania', 'Mauritius', 'Mexico', 'Micronesia', 'Moldova', 'Monaco', 'Mongolia', 'Montenegro', 'Morocco', 'Mozambique', 'Myanmar',
  'Namibia', 'Nauru', 'Nepal', 'Netherlands', 'New Zealand', 'Nicaragua', 'Niger', 'Nigeria', 'North Korea', 'North Macedonia', 'Norway',
  'Oman',
  'Pakistan', 'Palau', 'Palestine', 'Panama', 'Papua New Guinea', 'Paraguay', 'Peru', 'Philippines', 'Poland', 'Portugal',
  'Qatar',
  'Romania', 'Russia', 'Rwanda',
  'Saint Kitts and Nevis', 'Saint Lucia', 'Saint Vincent and the Grenadines', 'Samoa', 'San Marino', 'Sao Tome and Principe', 'Saudi Arabia', 'Senegal', 'Serbia', 'Seychelles', 'Sierra Leone', 'Singapore', 'Slovakia', 'Slovenia', 'Solomon Islands', 'Somalia', 'South Africa', 'South Korea', 'South Sudan', 'Spain', 'Sri Lanka', 'Sudan', 'Suriname', 'Sweden', 'Switzerland', 'Syria',
  'Taiwan', 'Tajikistan', 'Tanzania', 'Thailand', 'Timor-Leste', 'Togo', 'Tonga', 'Trinidad and Tobago', 'Tunisia', 'Turkey', 'Turkmenistan', 'Tuvalu',
  'Uganda', 'Ukraine', 'United Arab Emirates', 'United Kingdom', 'United States', 'Uruguay', 'Uzbekistan',
  'Vanuatu', 'Vatican City', 'Venezuela', 'Vietnam',
  'Yemen',
  'Zambia', 'Zimbabwe'
];

interface PersonalDetailsSectionProps {
  data: Pick<PersonalInfo, 'firstName' | 'lastName' | 'hasOtherNames' | 'otherFirstName' | 'otherLastName' | 'sex' | 'dateOfBirth' | 'placeOfBirth' | 'countryOfBirth' | 'citizenship'>;
  onChange: (field: string, value: any) => void;
  validationErrors: Record<string, string>;
}

export const PersonalDetailsSection = React.memo<PersonalDetailsSectionProps>(({ 
  data, 
  onChange, 
  validationErrors 
}) => {
  const countryOptions = COUNTRIES_LIST.map(country => ({ value: country, label: country }));

  return (
    <FormSection 
      title="Personal Details" 
      icon={UserIcon}
      required
    >
      {/* Names Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <FormInput
          label="1. Family name (as shown on your passport or travel document)"
          value={data.lastName}
          onChange={(value) => onChange('lastName', value)}
          required
          error={validationErrors.lastName}
          hint="*Family name (as shown on your passport or travel document)"
        />
        <FormInput
          label="2. Given name(s) (as shown on your passport or travel document)"
          value={data.firstName}
          onChange={(value) => onChange('firstName', value)}
          required
          error={validationErrors.firstName}
          hint="*Given name(s) (as shown on your passport or travel document)"
        />
      </div>

      {/* Other Names Section */}
      <FormRadioGroup
        legend="3. Have you ever used any other name (e.g. nickname)?"
        name="hasOtherNames"
        value={data.hasOtherNames}
        onChange={(value) => onChange('hasOtherNames', value)}
        options={[
          { value: false, label: 'No' },
          { value: true, label: 'Yes' }
        ]}
        error={validationErrors.hasOtherNames}
      />

      {data.hasOtherNames && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <FormInput
            label="Family Name"
            value={data.otherLastName}
            onChange={(value) => onChange('otherLastName', value)}
            error={validationErrors.otherLastName}
          />
          <FormInput
            label="Given Name"
            value={data.otherFirstName}
            onChange={(value) => onChange('otherFirstName', value)}
            error={validationErrors.otherFirstName}
          />
        </div>
      )}

      {/* Sex, Date of Birth, Place of Birth, Country of Birth */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <FormRadioGroup
          legend="4. Sex"
          name="sex"
          value={data.sex}
          onChange={(value) => onChange('sex', value)}
          required
          options={[
            { value: 'Male', label: 'Male' },
            { value: 'Female', label: 'Female' },
            { value: 'Others', label: 'Others' }
          ]}
          error={validationErrors.sex}
        />
        <FormInput
          label="5. Date of Birth"
          value={data.dateOfBirth}
          onChange={(value) => onChange('dateOfBirth', value)}
          type="date"
          required
          error={validationErrors.dateOfBirth}
        />
        <FormInput
          label="6. City/Town"
          value={data.placeOfBirth}
          onChange={(value) => onChange('placeOfBirth', value)}
          required
          error={validationErrors.placeOfBirth}
        />
        <FormSelect
          label="7. Country or Territory"
          value={data.countryOfBirth}
          onChange={(value) => onChange('countryOfBirth', value)}
          options={countryOptions}
          required
          error={validationErrors.countryOfBirth}
        />
      </div>

      {/* Citizenship */}
      <div className="grid grid-cols-1 lg:grid-cols-1 gap-4">
        <FormSelect
          label="8. Citizenship"
          value={data.citizenship}
          onChange={(value) => onChange('citizenship', value)}
          options={countryOptions}
          required
          error={validationErrors.citizenship}
        />
      </div>
    </FormSection>
  );
});

PersonalDetailsSection.displayName = 'PersonalDetailsSection';
