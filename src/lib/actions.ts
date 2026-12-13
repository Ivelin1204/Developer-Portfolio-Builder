import { usePortfolio } from '../store';
import type { PortfolioData } from '../types';
import { confirmDialog, toast } from '../ui/feedback';
import { firstName, hasAnyContent } from './data';
import { exportJson, importJson, pickFile } from './files';

const snapshot = (): PortfolioData => {
  const s = usePortfolio.getState();
  return { profile: s.profile, skills: s.skills, projects: s.projects, experience: s.experience, education: s.education, design: s.design };
};

export async function importFlow() {
  const file = await pickFile('.json,application/json');
  if (!file) return;
  try {
    const data = await importJson(file);
    if (hasAnyContent(snapshot())) {
      const ok = await confirmDialog({
        title: 'Replace your answers?',
        body: `The file will replace everything you have entered so far with ${data.profile.name || 'the imported'} portfolio.`,
        confirm: 'Replace answers',
      });
      if (!ok) return;
    }
    const s = usePortfolio.getState();
    s.replaceData(data);
    s.setScreen('done');
    toast(data.profile.name ? `Imported ${firstName(data.profile.name)}'s portfolio` : 'Imported your portfolio');
  } catch (err) {
    toast((err as Error).message, 'error');
  }
}

export function exportFlow() {
  exportJson(snapshot());
  toast('Exported your answers as a JSON file');
}

export async function startOverFlow() {
  const ok = await confirmDialog({
    title: 'Start over?',
    body: 'This clears every answer and your photo from this browser. Export your answers first if you want to keep them.',
    confirm: 'Clear everything',
    danger: true,
  });
  if (ok) usePortfolio.getState().reset();
}
