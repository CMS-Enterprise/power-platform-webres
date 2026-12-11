import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes
} from 'react';

import type { IntakeDraft } from '../../domain/intake';

export type FormErrors = Record<string, string>;
export type SetDraft = (draft: IntakeDraft) => void;

type FormFieldProps = {
  id: string;
  label: string;
  hint?: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
};

export function FormField({
  id,
  label,
  hint,
  required = false,
  error,
  children
}: FormFieldProps) {
  return (
    <div className={`field ${error ? 'field-error' : ''}`} id={`field-${id}`}>
      <label htmlFor={id}>
        {label}
        {required && <span className="required"> (Required)</span>}
      </label>
      {hint && (
        <div className="hint" id={`${id}-hint`}>
          {hint}
        </div>
      )}
      {error && (
        <div className="error-text" id={`${id}-error`}>
          {error}
        </div>
      )}
      {children}
    </div>
  );
}

type DraftFieldProps = {
  draft: IntakeDraft;
  setDraft: SetDraft;
  name: keyof IntakeDraft;
};

export function DraftInput({
  draft,
  setDraft,
  name,
  ...inputProps
}: DraftFieldProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      id={String(name)}
      name={String(name)}
      value={String(draft[name] ?? '')}
      onChange={event => setDraft({ ...draft, [name]: event.target.value })}
      {...inputProps}
    />
  );
}

export function DraftTextArea({
  draft,
  setDraft,
  name,
  ...textAreaProps
}: DraftFieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      id={String(name)}
      value={String(draft[name] ?? '')}
      onChange={event => setDraft({ ...draft, [name]: event.target.value })}
      rows={6}
      {...textAreaProps}
    />
  );
}

export function DraftSelect({
  draft,
  setDraft,
  name,
  children,
  ...selectProps
}: DraftFieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      id={String(name)}
      value={String(draft[name] ?? '')}
      onChange={event => setDraft({ ...draft, [name]: event.target.value })}
      {...selectProps}
    >
      <option value="">- Select -</option>
      {children}
    </select>
  );
}

type Choice = readonly [value: string, label: string];

type RadioGroupProps = DraftFieldProps & {
  options: readonly Choice[];
};

export function RadioGroup({
  draft,
  setDraft,
  name,
  options
}: RadioGroupProps) {
  return (
    <div className="choices">
      {options.map(([value, label]) => (
        <label className="choice" key={value}>
          <input
            type="radio"
            name={String(name)}
            checked={draft[name] === value}
            onChange={() => setDraft({ ...draft, [name]: value })}
          />
          {label}
        </label>
      ))}
    </div>
  );
}

type CheckboxGroupProps = {
  values: string[];
  setValues: (values: string[]) => void;
  options: readonly Choice[];
};

export function CheckboxGroup({
  values,
  setValues,
  options
}: CheckboxGroupProps) {
  return (
    <div className="choices">
      {options.map(([value, label]) => (
        <label className="choice" key={value}>
          <input
            type="checkbox"
            checked={values.includes(value)}
            onChange={event =>
              setValues(
                event.target.checked
                  ? [...values, value]
                  : values.filter(currentValue => currentValue !== value)
              )
            }
          />
          {label}
        </label>
      ))}
    </div>
  );
}

export function RequiredFieldsText() {
  return (
    <p className="required-note">
      <span>*</span> Indicates a required field
    </p>
  );
}
