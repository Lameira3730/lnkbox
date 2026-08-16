export interface ExperienceItem {
  id: string;
  title: string;
  company: string;
  startDate: string;
  endDate?: string | 'Present';
  description: string | string[];
}

export interface EducationItem {
  institution: string;
  degree: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  description: string | string[];
  link?: string;
  technologies?: string[];
}

export interface CVData {
  contactInfo: {
    name: string;
    email: string;
    location: string;
    linkedin?: string;
    portfolio?: string;
  };
  summary: string;
  experience: ExperienceItem[];
  projects: ProjectItem[];
  education: EducationItem[];
  skills: string[];
  templateId: string;
}
