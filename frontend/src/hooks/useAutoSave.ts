/**
 * Auto Save Hook - FIXED VERSION
 * Automatically saves form data with debouncing
 */

import { useEffect, useState, useRef, useCallback } from 'react';

interface UseAutoSaveOptions {
  delay?: number;
  onSave?: (data: any) => Promise<void>;
  enabled?: boolean;
}

export const useAutoSave = <T>(
  data: T,
  options: UseAutoSaveOptions = {}
) => {
  const {
    delay = 5000,
    onSave,
    enabled = true
  } = options;

  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [rateLimitResetTime, setRateLimitResetTime] = useState<number | null>(null);
  
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isFirstRender = useRef(true);
  const saveInProgress = useRef(false);
  const latestDataRef = useRef(data);
  const onSaveRef = useRef(onSave);
  const lastDataStringRef = useRef<string>('');
  const performSaveRef = useRef<() => Promise<void>>();
  
  // Update refs when values change (doesn't trigger effect)
  useEffect(() => {
    latestDataRef.current = data;
  }, [data]);
  
  useEffect(() => {
    onSaveRef.current = onSave;
  }, [onSave]);

  // Stable save function
  const performSave = useCallback(async () => {
    if (!onSaveRef.current || saveInProgress.current || isRateLimited) {
      return;
    }

    try {
      saveInProgress.current = true;
      setIsSaving(true);
      setError(null);
      
      await onSaveRef.current(latestDataRef.current);
      
      setLastSaved(new Date());
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Auto-save failed';
      
      if (errorMessage.includes('Rate limit exceeded') || errorMessage.includes('RATE_LIMITED')) {
        setIsRateLimited(true);
        
        const resetTimeMatch = errorMessage.match(/Try again in (\d+) seconds/);
        if (resetTimeMatch) {
          const resetSeconds = parseInt(resetTimeMatch[1], 10);
          setRateLimitResetTime(Date.now() + (resetSeconds * 1000));
          
          setTimeout(() => {
            setIsRateLimited(false);
            setRateLimitResetTime(null);
          }, resetSeconds * 1000);
        } else {
          setRateLimitResetTime(Date.now() + 60000);
          setTimeout(() => {
            setIsRateLimited(false);
            setRateLimitResetTime(null);
          }, 60000);
        }
      } else {
        setError(errorMessage);
      }
      
    } finally {
      saveInProgress.current = false;
      setIsSaving(false);
    }
  }, [isRateLimited]);

  // Update performSave ref
  useEffect(() => {
    performSaveRef.current = performSave;
  }, [performSave]);

  // Main auto-save effect - FIXED: Now detects data changes
  useEffect(() => {
    // Skip on first render
    if (isFirstRender.current) {
      isFirstRender.current = false;
      lastDataStringRef.current = JSON.stringify(data);
      return;
    }

    if (!enabled || !onSaveRef.current || isRateLimited) {
      return;
    }

    // Check if data actually changed
    const currentDataString = JSON.stringify(data);
    if (currentDataString === lastDataStringRef.current) {
      return; // No changes, don't save
    }
    
    lastDataStringRef.current = currentDataString;

    // Clear existing timeout to debounce
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Schedule new save using ref to avoid dependency issues
    timeoutRef.current = setTimeout(() => {
      performSaveRef.current?.();
    }, delay);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  // FIXED: Now includes data to detect changes, removed performSave to avoid infinite loop
  }, [data, delay, enabled, isRateLimited]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);
  
  const clearRateLimit = useCallback(() => {
    setIsRateLimited(false);
    setRateLimitResetTime(null);
  }, []);

  return {
    isSaving,
    lastSaved,
    error,
    clearError,
    isRateLimited,
    rateLimitResetTime,
    clearRateLimit
  };
};