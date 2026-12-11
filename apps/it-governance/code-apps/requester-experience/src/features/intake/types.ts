import type { FormErrors, SetDraft } from '../../components/form/FormControls';
import type { IntakeDraft } from '../../domain/intake';

export type IntakePageProps = {
  draft: IntakeDraft;
  setDraft: SetDraft;
  errors: FormErrors;
};
