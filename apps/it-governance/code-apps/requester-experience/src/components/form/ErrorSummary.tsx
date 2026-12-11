import type { FormErrors } from './FormControls';

type ErrorSummaryProps = {
  errors: FormErrors;
};

function focusField(fieldName: string) {
  const fieldContainer = document.getElementById(`field-${fieldName}`);
  const input = fieldContainer?.querySelector<HTMLElement>(
    'input, select, textarea, button'
  );

  input?.focus();
}

export function ErrorSummary({ errors }: ErrorSummaryProps) {
  const entries = Object.entries(errors);

  if (entries.length === 0) {
    return null;
  }

  return (
    <section
      className="alert alert-error"
      role="alert"
      tabIndex={-1}
      id="error-summary"
    >
      <h2>There is a problem</h2>
      <ul>
        {entries.map(([fieldName, message]) => (
          <li key={fieldName}>
            <button
              className="error-link"
              type="button"
              onClick={() => focusField(fieldName)}
            >
              {message}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
