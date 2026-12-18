import { navigateToIntake } from '../../../app/routes';
import {
  isEditable,
  validateAll,
  type IntakeDraft,
  type IntakeStep
} from '../../../domain/intake';
import { intakeStepTitles } from '../intakeSteps';

type ReviewPageProps = {
  draft: IntakeDraft;
  busy: boolean;
  submit: () => void;
};

const reviewSteps: IntakeStep[] = [
  'contact',
  'request',
  'contract',
  'documents'
];

export function ReviewPage({ draft, busy, submit }: ReviewPageProps) {
  const errors = validateAll(draft);
  const hasErrors = Object.keys(errors).length > 0;
  const editable = isEditable(draft);

  return (
    <>
      <h1>Review your Intake Request</h1>
      <p className="lead">
        Review your answers before submitting. After submission, you will not be
        able to edit unless the Governance Team requests changes.
      </p>

      {hasErrors && (
        <div className="alert alert-error">
          <h2>Your request is not ready to submit</h2>
          <p>
            Return to the indicated sections and complete the required
            information.
          </p>
        </div>
      )}

      {reviewSteps.map(step => (
        <section className="review-section" key={step}>
          <div>
            <h2>{intakeStepTitles[step]}</h2>
            <button
              type="button"
              className="button-link"
              onClick={() => navigateToIntake(draft.id, step)}
            >
              {editable ? 'Edit' : 'View'}
            </button>
          </div>
          <ReviewSectionContent draft={draft} step={step} />
        </section>
      ))}

      <button
        className="button-large"
        disabled={busy || hasErrors || !editable}
        onClick={submit}
      >
        {busy ? 'Submitting…' : 'Submit Intake Request'}
      </button>
    </>
  );
}

function ReviewSectionContent({
  draft,
  step
}: {
  draft: IntakeDraft;
  step: IntakeStep;
}) {
  if (step === 'contact') {
    return (
      <dl>
        <dt>Requester</dt>
        <dd>
          {draft.requesterName} — {draft.requesterComponent}
        </dd>
        <dt>Business owner</dt>
        <dd>{draft.businessOwnerName}</dd>
        <dt>Product manager</dt>
        <dd>{draft.productManagerName}</dd>
      </dl>
    );
  }

  if (step === 'request') {
    return (
      <dl>
        <dt>Request name</dt>
        <dd>{draft.name}</dd>
        <dt>Business need</dt>
        <dd>{draft.businessNeed}</dd>
        <dt>Proposed solution</dt>
        <dd>{draft.proposedSolution}</dd>
      </dl>
    );
  }

  if (step === 'contract') {
    return (
      <dl>
        <dt>Funding</dt>
        <dd>{draft.existingFunding || 'Not answered'}</dd>
        <dt>Contract status</dt>
        <dd>{draft.contractStatus || 'Not answered'}</dd>
      </dl>
    );
  }

  return (
    <p>
      {draft.documents.length} document
      {draft.documents.length === 1 ? '' : 's'} uploaded
    </p>
  );
}
