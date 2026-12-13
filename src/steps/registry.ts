/** The order of the conversation. Components live in steps/index.tsx. */
export const STEPS = [
  { id: 'name', label: 'Name' },
  { id: 'role', label: 'Role' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
  { id: 'style', label: 'Style' },
] as const;

export type StepId = (typeof STEPS)[number]['id'];
