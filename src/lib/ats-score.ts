import { CVData } from '@/types/cv';
import { ATSReport, ATSCheckItem, CheckCategory, CheckSeverity } from '@/types/ats';
import { CvLocale } from '@/types/database';

// 1. Constantes & Dicionários por idioma
const ACTION_VERBS: Record<CvLocale, Set<string>> = {
  pt: new Set([
    'desenvolvi', 'liderei', 'otimizei', 'construí', 'geri', 'implementei', 'criei', 'analisei', 'resolvi',
    'coordenei', 'supervisionei', 'direcionei', 'implementei', 'otimizei', 'lançei', 'transformei',
    'construí', 'projetuei', 'arquitetuei', 'refatorei', 'migrei', 'escalei', 'automatizei'
  ]),
  en: new Set([
    'built', 'led', 'optimized', 'engineered', 'developed', 'created', 'managed', 'delivered', 'spearheaded',
    'designed', 'architected', 'automated', 'scaled', 'refactored', 'migrated', 'launched', 'orchestrated',
    'coordinated', 'supervised', 'directed', 'implemented', 'optimized', 'launched', 'transformed',
    'built', 'designed', 'architected', 'refactored', 'migrated', 'scaled', 'automated'
  ]),
  es: new Set([
    'desarrollé', 'lideré', 'optimizé', 'construí', 'gestioné', 'implementé', 'creé', 'analicé', 'resolví',
    'coordiné', 'supervisé', 'dirigí', 'implementé', 'optimicé', 'lancé', 'transformé',
    'diseñé', 'arquitecturé', 'refactoré', 'migré', 'escalé', 'automaticé'
  ]),
  fr: new Set([
    'développé', 'dirigé', 'optimisé', 'construit', 'géré', 'implémenté', 'créé', 'analysé', 'résolu',
    'coordonné', 'supervisé', 'dirigé', 'implémenté', 'optimisé', 'lancé', 'transformé',
    'conçu', 'architecturé', 'refactoré', 'migré', 'échelonné', 'automatisé'
  ]),
  de: new Set([
    'entwickelt', 'geleitet', 'optimiert', 'erstellt', 'verwaltet', 'implementiert', 'geschaffen', 'analysiert', 'gelöst',
    'koordiniert', 'supervisiert', 'gesteuert', 'implementiert', 'optimiert', 'gestartet', 'transformiert',
    'entworfen', 'architekturiert', 'refaktorisiert', 'migriert', 'skaliert', 'automatisiert'
  ]),
};

const CLICHES: Record<CvLocale, Set<string>> = {
  pt: new Set([
    'proativo', 'perfeccionista', 'hard worker', 'pro-active', 'perfectionist', 'dinâmico', 'viciado em trabalho',
    'team player', 'trabalhador em equipa', 'comunicativo', 'orientado a resultados', 'pensador fora da caixa'
  ]),
  en: new Set([
    'proactive', 'perfectionist', 'hard worker', 'pro-active', 'perfectionist', 'dynamic', 'workaholic',
    'team player', 'team worker', 'communicative', 'results-oriented', 'out of the box thinker'
  ]),
  es: new Set([
    'proactivo', 'perfeccionista', 'trabajador duro', 'pro-activo', 'perfectionista', 'dinámico', 'adicto al trabajo',
    'jugador de equipo', 'trabajador en equipo', 'comunicativo', 'orientado a resultados', 'pensador fuera de la caja'
  ]),
  fr: new Set([
    'proactif', 'perfectionniste', 'travailleur acharné', 'pro-actif', 'perfectionniste', 'dynamique', 'workaholic',
    'joueur d\'équipe', 'travailleur en équipe', 'communicatif', 'orienté résultats', 'penseur hors des sentiers battus'
  ]),
  de: new Set([
    'proaktiv', 'perfektionist', 'harter arbeiter', 'pro-aktiv', 'perfektionist', 'dynamisch', 'workaholic',
    'teamplayer', 'teamarbeiter', 'kommunikativ', 'ergebnisorientiert', 'querdenker'
  ]),
};

const METRIC_PATTERNS: Record<CvLocale, RegExp> = {
  pt: /(\d+(?:[.,]\d+)?%|(?:R\$|€|\$|£)\s?\d+(?:[.,]\d{3})*(?:[.,]\d+)?|\d+(?:[.,]\d+)?\s?[kKmM]|\d+\s?(x|X)|\d{1,3}(?:[.,]\d{3})+(?:[.,]\d+)?|\d{4,})/,
  en: /(\d+(?:[.,]\d+)?%|(?:\$|£|€)\s?\d{1,3}(?:,\d{3})*(?:\.\d+)?|\d+(?:[.,]\d+)?\s?[kKmM]|\d+\s?(x|X)|\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d{4,})/,
  es: /(\d+(?:[.,]\d+)?%|(?:€|\$)\s?\d{1,3}(?:[.\s]\d{3})*(?:[.,]\d+)?|\d+(?:[.,]\d+)?\s?[kKmM]|\d+\s?(x|X)|\d{1,3}(?:[.\s]\d{3})+(?:[.,]\d+)?|\d{4,})/,
  fr: /(\d+(?:[.,]\d+)?%|(?:€|\$)\s?\d{1,3}(?:[.\s]\d{3})*(?:[.,]\d+)?|\d+(?:[.,]\d+)?\s?[kKmM]|\d+\s?(x|X)|\d{1,3}(?:[.\s]\d{3})+(?:[.,]\d+)?|\d{4,})/,
  de: /(\d+(?:[.,]\d+)?%|(?:€|\$)\s?\d{1,3}(?:[.,]\d{3})*(?:[.,]\d+)?|\d+(?:[.,]\d+)?\s?[kKmM]|\d+\s?(x|X)|\d{1,3}(?:[.,]\d{3})+(?:[.,]\d+)?|\d{4,})/,
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ATS_SAFE_TEMPLATES = new Set(['classic', 'modern', 'minimal', 'simple-ats-1', 'professional-clean']);

// 2. Helpers
const normalizeBullets = (desc: string | string[]): string[] =>
  Array.isArray(desc) ? desc : desc.split('\n').filter(l => l.trim());

const countWords = (text: string): number => text.trim().split(/\s+/).length;

// 3. Motor Principal
export function calculateATSScore(cvData: CVData, isProUser: boolean, cvLocale: CvLocale = 'pt'): ATSReport {
  const checks: ATSCheckItem[] = [];
  const verbs = ACTION_VERBS[cvLocale] || ACTION_VERBS.pt;
  const cliches = CLICHES[cvLocale] || CLICHES.pt;

  // ---- QUALIDADE & LINGUAGEM (60 pts) ----
  const allBullets = [
    ...(cvData.summary ? normalizeBullets(cvData.summary) : []),
    ...cvData.experience.flatMap(e => normalizeBullets(e.description)),
    ...cvData.projects.flatMap(p => normalizeBullets(p.description))
  ];

  const hasActionVerbs = allBullets.length > 0 && allBullets.some(b => {
    const words = b.toLowerCase().split(/\s+/).map(w => w.replace(/[.,;:]$/, ''));
    return words.some(w => verbs.has(w));
  });
  checks.push({
    id: 'lang-verbs',
    category: 'content',
    titleKey: 'ats.checks.lang_verbs.title',
    descriptionKey: hasActionVerbs ? 'ats.checks.lang_verbs.desc_ok' : 'ats.checks.lang_verbs.desc_bad',
    severity: hasActionVerbs ? 'success' : 'warning',
    scoreWeight: 25,
    passed: hasActionVerbs,
    isProOnly: true
  });

  const metricRegex = METRIC_PATTERNS[cvLocale] || METRIC_PATTERNS.pt;
  const hasMetrics = allBullets.some(b => metricRegex.test(b));
  checks.push({
    id: 'lang-metrics',
    category: 'content',
    titleKey: 'ats.checks.lang_metrics.title',
    descriptionKey: hasMetrics ? 'ats.checks.lang_metrics.desc_ok' : 'ats.checks.lang_metrics.desc_bad',
    severity: hasMetrics ? 'success' : 'warning',
    scoreWeight: 25,
    passed: hasMetrics,
    isProOnly: true
  });

  const hasCliches = allBullets.some(b => {
    const lowerBullet = b.toLowerCase();
    return Array.from(cliches).some(c => new RegExp(`\\b${c}\\b`).test(lowerBullet));
  });
  checks.push({
    id: 'lang-cliches',
    category: 'content',
    titleKey: 'ats.checks.lang_cliches.title',
    descriptionKey: hasCliches ? 'ats.checks.lang_cliches.desc_found' : 'ats.checks.lang_cliches.desc_clean',
    severity: hasCliches ? 'warning' : 'success',
    scoreWeight: 10,
    passed: !hasCliches,
    isProOnly: true
  });

  // ---- COMPETÊNCIAS (40 pts) ----
  const skillsOk = cvData.skills.length >= 5;
  checks.push({
    id: 'skills-density',
    category: 'skills',
    titleKey: 'ats.checks.skills_density.title',
    descriptionKey: skillsOk ? 'ats.checks.skills_density.desc_ok' : 'ats.checks.skills_density.desc_bad',
    severity: skillsOk ? 'success' : 'warning',
    scoreWeight: 40,
    passed: skillsOk,
    descriptionInterpolations: { count: cvData.skills.length }
  });

  // ---- SCORE FINAL ----
  const eligibleChecks = isProUser
    ? checks
    : checks.filter(c => !c.isProOnly);
  const totalWeight = eligibleChecks.reduce((s, c) => s + c.scoreWeight, 0);
  const passedWeight = eligibleChecks.filter(c => c.passed).reduce((s, c) => s + c.scoreWeight, 0);
  const score = totalWeight > 0 ? Math.round((passedWeight / totalWeight) * 100) : 0;

  let tier: 'poor' | 'fair' | 'good' | 'excellent' = 'poor';
  if (score >= 90) tier = 'excellent';
  else if (score >= 70) tier = 'good';
  else if (score >= 50) tier = 'fair';

  return {
    score,
    tier,
    checks,
    passedCount: checks.filter(c => c.passed).length,
    totalCount: checks.length
  };
}