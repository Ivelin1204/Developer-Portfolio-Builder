import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { create } from 'zustand';
import { useT } from '../i18n';

/* ---------- Toasts ---------- */

/** An optional button in the toast, e.g. "Undo" after an AI edit. */
export interface ToastAction { label: string; run: () => void }
interface Toast { id: number; text: string; tone: 'ok' | 'error'; action?: ToastAction }
interface ToastState {
  toasts: Toast[];
  push: (text: string, tone?: Toast['tone'], action?: ToastAction) => void;
  drop: (id: number) => void;
}

let seq = 0;
const useToasts = create<ToastState>((set) => ({
  toasts: [],
  push: (text, tone = 'ok', action) => {
    const id = ++seq;
    set((s) => ({ toasts: [...s.toasts, { id, text, tone, action }] }));
    // Toasts with an action stay longer so there is time to use it.
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), action ? 8000 : 4200);
  },
  drop: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export const toast = (text: string, tone?: Toast['tone'], action?: ToastAction) => useToasts.getState().push(text, tone, action);

export function Toasts() {
  const { toasts, drop } = useToasts();
  return (
    <div className="toasts" role="status" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            className={`toast toast-${t.tone}`}
            onClick={() => drop(t.id)}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
          >
            <span>{t.text}</span>
            {t.action && (
              <button type="button" className="toast-action"
                onClick={(e) => { e.stopPropagation(); t.action!.run(); drop(t.id); }}>
                {t.action.label}
              </button>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/* ---------- Confirm dialog ---------- */

interface ConfirmRequest {
  title: string;
  body: string;
  confirm: string;
  danger?: boolean;
  resolve: (ok: boolean) => void;
}
const useConfirmStore = create<{ req: ConfirmRequest | null; set: (r: ConfirmRequest | null) => void }>((set) => ({
  req: null,
  set: (req) => set({ req }),
}));

export const confirmDialog = (opts: Omit<ConfirmRequest, 'resolve'>) =>
  new Promise<boolean>((resolve) => useConfirmStore.getState().set({ ...opts, resolve }));

export function ConfirmHost() {
  const { req, set } = useConfirmStore();
  const t = useT();
  const confirmRef = useRef<HTMLButtonElement>(null);

  const close = (ok: boolean) => {
    req?.resolve(ok);
    set(null);
  };

  useEffect(() => {
    if (!req) return;
    confirmRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <AnimatePresence>
      {req && (
        <motion.div
          className="scrim"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) close(false); }}
        >
          <motion.div
            className="dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          >
            <h2 id="confirm-title">{req.title}</h2>
            <p>{req.body}</p>
            <div className="dialog-actions">
              <button type="button" className="btn btn-ghost" onClick={() => close(false)}>{t.common.cancel}</button>
              <button
                ref={confirmRef}
                type="button"
                className={`btn ${req.danger ? 'btn-danger' : 'btn-primary'}`}
                onClick={() => close(true)}
              >
                {req.confirm}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
