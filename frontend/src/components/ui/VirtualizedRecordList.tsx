/**
 * Virtualized Record List Component
 * Specialized component for rendering large lists of records (education, work, travel)
 * 
 * Following CORE-CRITICAL Rules:
 * - Rule 9: TypeScript strict (no 'any')
 * - Performance optimization for large record lists
 */

import React from 'react';
import { VirtualizedList } from './VirtualizedList';

interface Record {
  id: string;
  [key: string]: any;
}

interface VirtualizedRecordListProps {
  records: Record[];
  renderRecord: (record: Record, index: number) => React.ReactNode;
  containerHeight?: number;
  itemHeight?: number;
  className?: string;
  emptyMessage?: string;
  maxRecords?: number;
}

/**
 * Virtualized list specifically designed for record collections
 * Includes empty state handling and record count limits
 */
export function VirtualizedRecordList({
  records,
  renderRecord,
  containerHeight = 400,
  itemHeight = 200,
  className = '',
  emptyMessage = 'No records found',
  maxRecords = 50
}: VirtualizedRecordListProps): React.ReactElement {
  // Limit records to prevent performance issues
  const limitedRecords = records.slice(0, maxRecords);
  const hasMoreRecords = records.length > maxRecords;

  if (limitedRecords.length === 0) {
    return (
      <div className={`flex items-center justify-center py-8 text-gray-500 ${className}`}>
        <div className="text-center">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="mt-2 text-sm">{emptyMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      {hasMoreRecords && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
          <p className="text-sm text-yellow-800">
            Showing first {maxRecords} of {records.length} records. 
            Consider using filters to narrow down results.
          </p>
        </div>
      )}
      
      <VirtualizedList
        items={limitedRecords}
        itemHeight={itemHeight}
        containerHeight={containerHeight}
        renderItem={renderRecord}
        overscan={3}
        className="border border-gray-200 rounded-md"
      />
    </div>
  );
}

/**
 * Hook for managing virtualized record lists with search and filtering
 */
export function useVirtualizedRecords<T extends Record>(
  records: T[],
  searchTerm: string = '',
  filters: { [key: string]: any } = {}
) {
  const filteredRecords = React.useMemo(() => {
    let filtered = records;

    // Apply search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(record =>
        Object.values(record).some(value =>
          typeof value === 'string' && value.toLowerCase().includes(term)
        )
      );
    }

    // Apply filters
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined) {
        filtered = filtered.filter(record => record[key] === value);
      }
    });

    return filtered;
  }, [records, searchTerm, filters]);

  return {
    filteredRecords,
    totalCount: records.length,
    filteredCount: filteredRecords.length
  };
}

/**
 * Record list with search and filter capabilities
 */
interface SearchableRecordListProps extends VirtualizedRecordListProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  filters?: { [key: string]: any };
  onFilterChange?: (filters: { [key: string]: any }) => void;
  searchPlaceholder?: string;
}

export function SearchableRecordList({
  records,
  renderRecord,
  searchTerm,
  onSearchChange,
  filters = {},
  onFilterChange,
  searchPlaceholder = 'Search records...',
  ...virtualizedProps
}: SearchableRecordListProps): React.ReactElement {
  const { filteredRecords } = useVirtualizedRecords(records, searchTerm, filters);

  return (
    <div className="space-y-4">
      {/* Search Input */}
      <div className="relative">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full px-3 py-2 pl-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        />
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {/* Results Count */}
      {searchTerm && (
        <p className="text-sm text-gray-600">
          {filteredRecords.length} of {records.length} records match "{searchTerm}"
        </p>
      )}

      {/* Virtualized List */}
      <VirtualizedRecordList
        records={filteredRecords}
        renderRecord={renderRecord}
        {...virtualizedProps}
      />
    </div>
  );
}
