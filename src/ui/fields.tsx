import { useEffect, useRef, type InputHTMLAttributes, type Ref, type TextareaHTMLAttributes } from 'react';

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string;
  value: string;
  onValue: (v: string) => void;
  hint?: string;
  big?: boolean;
  inputRef?: Ref<HTMLInputElement>;
}

export function Field({ label, value, onValue, hint, big, className, inputRef, ...rest }: FieldProps) {
  return (
    <label className={`field ${big ? 'field-big' : ''} ${className ?? ''}`}>
      <span className="field-label">{label}</span>
      <input ref={inputRef} value={value} onChange={(e) => onValue(e.target.value)} {...rest} />
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

interface AreaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> {
  label: string;
  value: string;
  onValue: (v: string) => void;
  soft?: number;
}

/** Textarea that grows with its content and shows a soft length guide. */
export function Area({ label, value, onValue, soft, ...rest }: AreaProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <label className="field">
      <span className="field-label">
        {label}
        {soft && (
          <span className={`counter ${value.length > soft ? 'counter-over' : ''}`}>
            {value.length} / {soft}
          </span>
        )}
      </span>
      <textarea ref={ref} rows={3} value={value} onChange={(e) => onValue(e.target.value)} {...rest} />
    </label>
  );
}
