import { describe, it, expect } from 'vitest';
import { calculateATSScore } from '@/lib/ats-score';
import { CVData } from '@/types/cv';

const baseCV: CVData = {
  contactInfo: { name: 'João', email: 'joao@test.com', location: 'Lisboa', linkedin: 'in/joao' },
  summary: 'Desenvolvedor apaixonado com mais de 5 anos de experiência na criação de aplicações web escaláveis e robustas.',
  experience: [{ id: '1', title: 'Dev', company: 'Tech Corp', startDate: '2020-01-01', endDate: '2022-01-01', description: 'Desenvolvi novas features.' }],
  projects: [],
  education: [{ institution: 'IST', degree: 'Engenharia' }],
  skills: ['React', 'TS', 'Node', 'SQL', 'AWS'],
  templateId: 'simple-ats-1'
};

describe('calculateATSScore - Engine de Auditoria', () => {
  it('deve retornar score baixo e não quebrar com CV vazio', () => {
    const emptyCV: CVData = {
      contactInfo: { name: '', email: '', location: '' },
      summary: '', experience: [], projects: [], education: [], skills: [], templateId: ''
    };
    const report = calculateATSScore(emptyCV, false);
    expect(report.score).toBe(0); // utilizador FREE: apenas skills-density conta (falha = 0)
    expect(report.passedCount).toBe(1); // lang-cliches passa (sem bullets = sem clichés)
  });

  it('deve calcular o tier corretamente baseado no score', () => {
    const excellentCV = { ...baseCV, skills: ['A', 'B', 'C', 'D', 'E'] };
    const report = calculateATSScore(excellentCV, true);
    expect(report.score).toBeGreaterThanOrEqual(70);
  });


  it('deve penalizar clichés (buzzwords)', () => {
    const cvComCliche: CVData = { 
      ...baseCV, 
      experience: [{ ...baseCV.experience[0], description: 'Sou um profissional proativo.' }] 
    };
    const report = calculateATSScore(cvComCliche, true);
    const clichesCheck = report.checks.find(c => c.id === 'lang-cliches');
    expect(clichesCheck?.passed).toBe(false);
  });

  it('deve detetar verbos de ação', () => {
    const cvComVerbo: CVData = { 
      ...baseCV, 
      experience: [{ ...baseCV.experience[0], description: 'Desenvolvi; feature nova.' }] 
    };
    const report = calculateATSScore(cvComVerbo, true);
    const verbCheck = report.checks.find(c => c.id === 'lang-verbs');
    expect(verbCheck?.passed).toBe(true);
  });
});
