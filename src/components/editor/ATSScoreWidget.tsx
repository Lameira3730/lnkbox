'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { calculateATSScore } from '@/lib/ats-score';
import { CVData } from '@/types/cv';
import { CheckCategory } from '@/types/ats';
import { CvLocale } from '@/types/database';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface Props {
  cvData: CVData;
  isProUser: boolean;
  cvLocale: CvLocale;
  onOpenCheckout: () => void;
}

export function ATSScoreWidget({ cvData, isProUser, cvLocale, onOpenCheckout }: Props) {
  const t = useTranslations('ATS.widget');
  const tGlobal = useTranslations('ATS');
  const tPro = useTranslations('Pro');
  const report = calculateATSScore(cvData, isProUser, cvLocale);
  const [isExpanded, setIsExpanded] = useState(false);

  const tierConfig = {
    poor:       { label: tGlobal('tiers.poor'), color: 'text-red-500', bg: 'bg-red-100 dark:bg-red-900/30' },
    fair:       { label: tGlobal('tiers.fair'), color: 'text-amber-500', bg: 'bg-amber-100 dark:bg-amber-900/30' },
    good:       { label: tGlobal('tiers.good'), color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30' },
    excellent:  { label: tGlobal('tiers.excellent'), color: 'text-green-500', bg: 'bg-green-100 dark:bg-green-900/30' }
  } as const;
  
  const tier = tierConfig[report.tier];

  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - report.score / 100);

  if (!isProUser) {
    return (
      <aside className="w-full space-y-4 sticky top-24">
        <Card className="p-4 flex flex-col items-center justify-center text-center space-y-2">
          <p className="text-sm font-medium text-gray-900 dark:text-white">
            {tPro('upgradeBanner.title')}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {tPro('upgradeBanner.description')}
          </p>
          <Button onClick={onOpenCheckout} variant="primary" className="w-full text-xs py-2 mt-2">
            {tPro('upgradeBanner.cta')}
          </Button>
        </Card>
      </aside>
    );
  }

  return (
    <aside className="w-full space-y-4 sticky top-24">
      <Card className="p-4 space-y-4 overflow-hidden">
        <div className="flex items-center gap-4">
          <div className="relative flex-shrink-0">
            <svg width="80" height="80" className="transform -rotate-90">
              <circle cx="40" cy="40" r={radius} fill="none" stroke="currentColor" strokeWidth="6" className="text-gray-200 dark:text-gray-700" />
              <circle 
                cx="40" 
                cy="40" 
                r={radius} 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="6" 
                strokeLinecap="round" 
                strokeDasharray={circumference} 
                strokeDashoffset={offset} 
                className={`${tier.color} transition-all duration-1000 ease-out`} 
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-gray-900 dark:text-white">{report.score}</span>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${tier.bg} ${tier.color}`}>
              {tier.label}
            </span>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 truncate">
              {t('checks_passed', { passed: report.passedCount, total: report.totalCount })}
            </p>
          </div>
        </div>

        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full text-xs text-indigo-600 dark:text-indigo-400 font-medium hover:underline py-2 border-t border-gray-100 dark:border-gray-800"
        >
          {isExpanded ? t('hide_details') : t('show_details')}
        </button>

        {isExpanded && (
          <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-gray-800 animate-in fade-in slide-in-from-top-2">
            {report.checks.map(check => (
              <div key={check.id} className="flex items-start gap-2 p-2 text-xs rounded-lg bg-gray-50 dark:bg-gray-800/50">
                <span className={`text-gray-700 dark:text-gray-300 break-words ${check.passed ? 'line-through opacity-50' : ''}`}>
                  {tGlobal(check.titleKey.replace('ats.', '') as any)}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </aside>
  );
}