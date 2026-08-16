export type CheckCategory = 'content' | 'skills';
export type CheckSeverity = 'success' | 'warning' | 'error';

export interface ATSCheckItem {
  id: string;
  category: CheckCategory;
  titleKey: string;       // translation key for title
  descriptionKey: string; // translation key for description
  severity: CheckSeverity;
  scoreWeight: number;
  passed: boolean;
  isProOnly?: boolean;
  // Optional interpolations for dynamic values (e.g., word counts, skill counts)
  titleInterpolations?: Record<string, string | number>;
  descriptionInterpolations?: Record<string, string | number>;
}

export interface ATSReport {
  score: number;
  tier: 'poor' | 'fair' | 'good' | 'excellent';
  checks: ATSCheckItem[];
  passedCount: number;
  totalCount: number;
}
