import { useState, useEffect, useMemo } from 'react';
import { calculateATSScore } from '@/lib/ats-score';
import { CVData } from '@/types/cv';
import { CvLocale } from '@/types/database';

export function useATSScore(cvData: CVData, isProUser: boolean, cvLocale: CvLocale, debounceMs = 500) {
  const [debouncedData, setDebouncedData] = useState(cvData);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedData(cvData);
    }, debounceMs);

    return () => clearTimeout(handler);
  }, [cvData, debounceMs]);

  const report = useMemo(() => {
    return calculateATSScore(debouncedData, isProUser, cvLocale);
  }, [debouncedData, isProUser, cvLocale]);

  return report;
}
