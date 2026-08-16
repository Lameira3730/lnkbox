import { calculateATSScore } from '@/lib/ats-score';
import { CVData } from '@/types/cv';

const testCV: CVData = {
  contactInfo: { name: 'João', email: 'joao@test.com', location: 'Lisboa', linkedin: 'in/joao' },
  summary: 'Desenvolvedor com 5 anos de experiência.',
  experience: [
    { id: '1', title: 'Dev', company: 'Tech Corp', startDate: '2020-01-01', endDate: '2022-01-01', description: 'Desenvolvi novas features. Liderizei equipa de 5 pessoas. Aumentei vendas em 50%.' }
  ],
  projects: [],
  education: [{ institution: 'IST', degree: 'Engenharia' }],
  skills: ['React', 'TS', 'Node', 'SQL', 'AWS'],
  templateId: 'simple-ats-1'
};

const cvWithoutVerbs: CVData = {
  ...testCV,
  experience: [
    { id: '1', title: 'Dev', company: 'Tech Corp', startDate: '2020-01-01', endDate: '2022-01-01', description: 'Responsável por novas features. Trabalhei com equipa de 5 pessoas. As vendas aumentaram 50%.' }
  ],
};

const cvWithoutMetrics: CVData = {
  ...testCV,
  experience: [
    { id: '1', title: 'Dev', company: 'Tech Corp', startDate: '2020-01-01', endDate: '2022-01-01', description: 'Desenvolvi novas features. Liderizei equipa.' }
  ],
};

console.log('=== CV COM VERBOS + MÉTRICAS (PRO) ===');
const r1 = calculateATSScore(testCV, true, 'pt');
console.log('Score:', r1.score, 'Tier:', r1.tier);
r1.checks.forEach(c => console.log(' ', c.id, 'passed:', c.passed, 'weight:', c.scoreWeight));

console.log('\n=== CV COM VERBOS + MÉTRICAS (FREE) ===');
const r2 = calculateATSScore(testCV, false, 'pt');
console.log('Score:', r2.score, 'Tier:', r2.tier);
r2.checks.forEach(c => console.log(' ', c.id, 'passed:', c.passed, 'weight:', c.scoreWeight, 'isProOnly:', c.isProOnly));

console.log('\n=== CV SEM VERBOS FORTES (PRO) ===');
const r3 = calculateATSScore(cvWithoutVerbs, true, 'pt');
console.log('Score:', r3.score, 'Tier:', r3.tier);
r3.checks.forEach(c => console.log(' ', c.id, 'passed:', c.passed, 'weight:', c.scoreWeight));

console.log('\n=== CV SEM MÉTRICAS (PRO) ===');
const r4 = calculateATSScore(cvWithoutMetrics, true, 'pt');
console.log('Score:', r4.score, 'Tier:', r4.tier);
r4.checks.forEach(c => console.log(' ', c.id, 'passed:', c.passed, 'weight:', c.scoreWeight));

console.log('\n=== CV VAZIO (FREE) ===');
const emptyCV: CVData = {
  contactInfo: { name: '', email: '', location: '' },
  summary: '', experience: [], projects: [], education: [], skills: [], templateId: ''
};
const r5 = calculateATSScore(emptyCV, false, 'pt');
console.log('Score:', r5.score, 'Tier:', r5.tier);
r5.checks.forEach(c => console.log(' ', c.id, 'passed:', c.passed, 'weight:', c.scoreWeight));