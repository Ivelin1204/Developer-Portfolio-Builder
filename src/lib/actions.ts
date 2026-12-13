import { getT } from '../i18n';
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
    const t = getT();
    if (hasAnyContent(snapshot())) {
      const ok = await confirmDialog({
        title: t.dialogs.replaceTitle,
        body: t.dialogs.replaceBody(data.profile.name.trim()),
        confirm: t.dialogs.replaceConfirm,
      });
      if (!ok) return;
    }
    const s = usePortfolio.getState();
    s.replaceData(data);
    s.setScreen('done');
    toast(t.toasts.imported(firstName(data.profile.name)));
  } catch (err) {
    toast(errorText(err), 'error');
  }
}

/** Turns an error code from lib/files.ts into a message in the current language. */
export function errorText(err: unknown): string {
  const code = (err as Error)?.message ?? '';
  return getT().errors[code] ?? code;
}

export function exportFlow() {
  exportJson(snapshot());
  toast(getT().toasts.exported);
}

export async function startOverFlow() {
  const t = getT();
  const ok = await confirmDialog({
    title: t.dialogs.startOverTitle,
    body: t.dialogs.startOverBody,
    confirm: t.dialogs.startOverConfirm,
    danger: true,
  });
  if (ok) usePortfolio.getState().reset();
}
