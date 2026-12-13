export type TemplateId = 'bento' | 'editorial' | 'minimal';
export type PaletteId = 'flame' | 'iris' | 'sun' | 'sky' | 'mint';
export type FontId = 'syne' | 'outfit' | 'fraunces' | 'mono';
export type Mode = 'light' | 'dark';
export type Lang = 'en' | 'bg';
export type FieldId =
  | 'tech' | 'hospitality' | 'transport' | 'retail' | 'health' | 'trades'
  | 'beauty' | 'education' | 'office' | 'creative' | 'services' | 'student';

export interface Profile {
  name: string;
  role: string;
  /** Line of work; drives suggestions, examples and how achievements are framed. '' until picked. */
  field: FieldId | '';
  about: string;
  avatar: string | null;
  email: string;
  phone: string;
  location: string;
  website: string;
  github: string;
  linkedin: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  tech: string;
  link: string;
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  period: string;
  description: string;
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  period: string;
}

export interface Design {
  template: TemplateId;
  palette: PaletteId;
  mode: Mode;
  font: FontId;
  /** Language of the portfolio and CV labels; 'auto' follows the app language. */
  lang: 'auto' | Lang;
}

export interface PortfolioData {
  profile: Profile;
  skills: string[];
  projects: Project[];
  experience: Experience[];
  education: Education[];
  design: Design;
}

export type ListKey = 'projects' | 'experience' | 'education';
