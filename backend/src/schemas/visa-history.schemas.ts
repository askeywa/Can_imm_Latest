/**
 * Visa History Validation Schemas
 * Zod schemas for validating visa history data
 */

import { z } from 'zod';

// Country enum
const CountrySchema = z.enum(['Canada', 'USA', 'UK', 'Australia', 'New Zealand', 'Other']);

// Visa status enum
const VisaStatusSchema = z.enum(['Approved', 'Rejected', 'Pending', 'Withdrawn', 'Other']);

// Current status enum
const CurrentStatusSchema = z.enum(['Valid', 'Expired', 'Cancelled']);

// Visa application schema - More lenient for incomplete forms
const VisaApplicationSchema = z.object({
  id: z.string().min(1).max(100),
  country: CountrySchema,
  uciNumber: z.string().regex(/^(\d{4}-\d{4}|\d{2}-\d{4}-\d{4})$/, 'UCI number must be in xxxx-xxxx or xx-xxxx-xxxx format').optional().or(z.literal('')),
  applicationNumber: z.string().regex(/^[A-Za-z]\d{9}$/, 'Application number must start with a letter followed by 9 digits').optional().or(z.literal('')),
  visaType: z.string().max(100).optional(),
  applicationDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Application date must be in YYYY-MM-DD format').optional().or(z.literal('')),
  status: VisaStatusSchema.optional().or(z.literal('')),
  decisionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Decision date must be in YYYY-MM-DD format').optional().or(z.literal('')),
  expiryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expiry date must be in YYYY-MM-DD format').optional().or(z.literal('')),
  rejectionReason: z.string().max(500).optional(),
  notes: z.string().max(1000).optional(),
  additionalNotes: z.string().max(1000).optional(),
  documents: z.array(z.string().url()).max(10).optional() // Array of file URLs
});

// Country visa data schema
const CountryVisaDataSchema = z.object({
  count: z.number().min(0).max(10),
  applications: z.array(VisaApplicationSchema).max(10)
});

// Visa history form data schema
export const VisaHistoryFormDataSchema = z.object({
  hasVisaHistory: z.boolean(),
  countries: z.array(CountrySchema).max(6),
  applications: z.record(CountrySchema, CountryVisaDataSchema)
});

/**
 * ADDED: Partial schema for drafts
 * All fields are optional to allow saving incomplete forms
 */
export const VisaHistoryDraftSchema = z.object({
  hasVisaHistory: z.boolean().optional(),
  countries: z.array(CountrySchema).max(6).optional(),
  applications: z.record(
    z.string(), // Country name as string
    z.object({
      count: z.number().min(0).max(10).optional(),
      applications: z.array(
        z.object({
          id: z.string().optional(),
          country: z.string().optional(),
          uciNumber: z.string().regex(/^(\d{4}-\d{4}|\d{2}-\d{4}-\d{4})$/, 'UCI number must be in xxxx-xxxx or xx-xxxx-xxxx format').optional(),
          applicationNumber: z.string().regex(/^[A-Za-z]\d{9}$/, 'Application number must start with a letter followed by 9 digits').optional(),
          visaType: z.string().max(100).optional(),
          applicationDate: z.string().optional(),
          status: z.string().optional(),
          decisionDate: z.string().optional(),
          expiryDate: z.string().optional(),
          rejectionReason: z.string().max(500).optional(),
          notes: z.string().max(1000).optional(),
          additionalNotes: z.string().max(1000).optional(),
          documents: z.array(z.string()).max(10).optional()
        })
      ).optional()
    }).optional()
  ).optional()
});

// Validation middleware
export const validateVisaHistoryData = (data: any) => {
  try {
    console.log('Validating visa history data:', JSON.stringify(data, null, 2));
    const result = VisaHistoryFormDataSchema.parse(data);
    console.log('Validation successful');
    return result;
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessages = error.errors.map(err => ({
        field: err.path.join('.'),
        message: err.message
      }));
      console.error('Validation failed:', errorMessages);
      throw new Error(`Validation failed: ${errorMessages.map(e => `${e.field}: ${e.message}`).join(', ')}`);
    }
    console.error('Validation error:', error);
    throw error;
  }
};

// Validation function for drafts
export const validateVisaHistoryDraft = (data: any) => {
  try {
    return VisaHistoryDraftSchema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessages = error.errors.map(err => ({
        field: err.path.join('.'),
        message: err.message
      }));
      throw new Error(`Draft validation failed: ${errorMessages.map(e => `${e.field}: ${e.message}`).join(', ')}`);
    }
    throw error;
  }
};

// Export individual schemas for reuse
export {
  CountrySchema,
  VisaStatusSchema,
  CurrentStatusSchema,
  VisaApplicationSchema,
  CountryVisaDataSchema
};
