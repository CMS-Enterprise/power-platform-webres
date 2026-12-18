import { useEffect, useRef, useState } from 'react';

import {
  navigateToConfirmation,
  navigateToDashboard,
  navigateToFeedback,
  navigateToIntake,
  navigateToTaskList
} from '../../app/routes';
import { ErrorSummary } from '../../components/form/ErrorSummary';
import type { FormErrors } from '../../components/form/FormControls';
import { intakeRepository } from '../../data/intakeRepository';
import {
  blankDraft,
  isEditable,
  steps,
  validateAll,
  validateStep,
  type ContactDraft,
  type FundingDraft,
  type IntakeDraft,
  type IntakeStep
} from '../../domain/intake';
import { intakeStepTitles } from './intakeSteps';
import { ContactDetailsPage } from './pages/ContactDetailsPage';
import { ContractDetailsPage } from './pages/ContractDetailsPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { RequestDetailsPage } from './pages/RequestDetailsPage';
import { ReviewPage } from './pages/ReviewPage';

type IntakeFlowProps = {
  requestId: string;
  step: IntakeStep;
};

type RelatedRecordBaseline = {
  contacts: ContactDraft[];
  fundingSources: FundingDraft[];
};

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function IntakeFlow({ requestId, step }: IntakeFlowProps) {
  const [draft, setDraft] = useState(blankDraft(requestId));
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const baseline = useRef<RelatedRecordBaseline>({
    contacts: [],
    fundingSources: []
  });

  useEffect(() => {
    let active = true;

    async function loadRequest() {
      try {
        const loadedDraft = await intakeRepository.get(requestId);

        if (!active) {
          return;
        }

        setDraft(loadedDraft);
        baseline.current = {
          contacts: loadedDraft.contacts,
          fundingSources: loadedDraft.fundingSources
        };
      } catch (loadError) {
        if (active) {
          setError(
            getErrorMessage(loadError, 'The request could not be loaded.')
          );
        }
      } finally {
        if (active) {
          setLoaded(true);
        }
      }
    }

    void loadRequest();

    return () => {
      active = false;
    };
  }, [requestId]);

  function navigate(stepToOpen: IntakeStep) {
    navigateToIntake(requestId, stepToOpen);
    window.scrollTo(0, 0);
  }

  async function save(nextStep?: IntakeStep) {
    const validationErrors = validateStep(step, draft);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      window.setTimeout(
        () => document.getElementById('error-summary')?.focus(),
        0
      );
      return;
    }

    setBusy(true);
    setError('');

    try {
      await intakeRepository.save(draft);

      if (step === 'contact') {
        await intakeRepository.replaceContacts(
          requestId,
          baseline.current.contacts,
          draft.contacts
        );
      }

      if (step === 'contract') {
        await intakeRepository.replaceFunding(
          requestId,
          baseline.current.fundingSources,
          draft.fundingSources
        );
      }

      baseline.current = {
        contacts: draft.contacts,
        fundingSources: draft.fundingSources
      };

      if (nextStep) {
        navigate(nextStep);
      }
    } catch (saveError) {
      setError(getErrorMessage(saveError, 'Your changes could not be saved.'));
    } finally {
      setBusy(false);
    }
  }

  async function uploadDocument(file: File) {
    setBusy(true);
    setError('');

    try {
      const document = await intakeRepository.upload(requestId, file);
      setDraft(currentDraft => ({
        ...currentDraft,
        documents: [...currentDraft.documents, document]
      }));
    } catch (uploadError) {
      setError(getErrorMessage(uploadError, 'The file could not be uploaded.'));
    } finally {
      setBusy(false);
    }
  }

  async function removeDocument(documentId: string) {
    setBusy(true);
    setError('');

    try {
      await intakeRepository.deleteDocument(documentId);
      setDraft(currentDraft => ({
        ...currentDraft,
        documents: currentDraft.documents.filter(
          document => document.id !== documentId
        )
      }));
    } catch (removeError) {
      setError(getErrorMessage(removeError, 'The file could not be removed.'));
    } finally {
      setBusy(false);
    }
  }

  async function submit() {
    const validationErrors = validateAll(draft);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setBusy(true);
    setError('');

    try {
      await intakeRepository.submit(draft);
      navigateToConfirmation(requestId);
    } catch (submitError) {
      setError(
        getErrorMessage(submitError, 'The request could not be submitted.')
      );
    } finally {
      setBusy(false);
    }
  }

  if (!loaded) {
    return (
      <main className="shell">
        <div className="loading">
          <span className="spinner" /> Loading your request…
        </div>
      </main>
    );
  }

  if (error && !draft.name) {
    return (
      <main className="shell">
        <div className="alert alert-error">
          <h1>We couldn’t load this request</h1>
          <p>{error}</p>
          <button onClick={navigateToDashboard}>Return to requests</button>
        </div>
      </main>
    );
  }

  const currentStepIndex = steps.indexOf(step);
  const readOnly = !isEditable(draft);

  return (
    <div className="layout">
      <IntakeNavigation currentStep={step} requestId={requestId} />
      <main className="form-main">
        {readOnly && (
          <div className="alert alert-info">
            This request has been submitted and is read-only.
          </div>
        )}
        {draft.formState === 100000002 && (
          <div className="alert alert-warning" role="status">
            <strong>The Governance Team requested changes.</strong>
            <span>
              Review their feedback, update the Intake Request, and resubmit it
              when you’re ready.
            </span>
            <button
              className="button-link alert-link"
              onClick={() => navigateToFeedback(requestId)}
            >
              View requested edits
            </button>
          </div>
        )}
        {error && (
          <div className="alert alert-error" role="alert">
            <h2>Your changes weren’t saved</h2>
            <p>{error}</p>
          </div>
        )}
        <ErrorSummary errors={errors} />

        <fieldset disabled={readOnly || busy} className="page-fieldset">
          <IntakePage
            draft={draft}
            setDraft={setDraft}
            errors={errors}
            step={step}
            busy={busy}
            uploadDocument={file => void uploadDocument(file)}
            removeDocument={documentId => void removeDocument(documentId)}
          />
        </fieldset>

        {step === 'review' ? (
          <ReviewPage draft={draft} busy={busy} submit={() => void submit()} />
        ) : (
          <PageActions
            busy={busy}
            readOnly={readOnly}
            step={step}
            currentStepIndex={currentStepIndex}
            navigate={navigate}
            save={save}
          />
        )}
      </main>
    </div>
  );
}

type IntakeNavigationProps = {
  currentStep: IntakeStep;
  requestId: string;
};

function IntakeNavigation({ currentStep, requestId }: IntakeNavigationProps) {
  const currentStepNumber = steps.indexOf(currentStep) + 1;

  return (
    <aside>
      <button
        className="back-link"
        onClick={() => navigateToTaskList(requestId)}
      >
        ← Governance task list
      </button>
      <p className="step-label">Intake Request</p>
      <p className="intake-step-count">
        Step {currentStepNumber} of {steps.length}
      </p>
      <p className="intake-step-title">{intakeStepTitles[currentStep]}</p>
      <progress
        aria-label={`Intake request: step ${currentStepNumber} of ${steps.length}`}
        max={steps.length}
        value={currentStepNumber}
      />
    </aside>
  );
}

type IntakePageProps = {
  draft: IntakeDraft;
  setDraft: (draft: IntakeDraft) => void;
  errors: FormErrors;
  step: IntakeStep;
  busy: boolean;
  uploadDocument: (file: File) => void;
  removeDocument: (documentId: string) => void;
};

function IntakePage({
  draft,
  setDraft,
  errors,
  step,
  busy,
  uploadDocument,
  removeDocument
}: IntakePageProps) {
  if (step === 'contact') {
    return (
      <ContactDetailsPage draft={draft} setDraft={setDraft} errors={errors} />
    );
  }

  if (step === 'request') {
    return (
      <RequestDetailsPage draft={draft} setDraft={setDraft} errors={errors} />
    );
  }

  if (step === 'contract') {
    return (
      <ContractDetailsPage draft={draft} setDraft={setDraft} errors={errors} />
    );
  }

  if (step === 'documents') {
    return (
      <DocumentsPage
        draft={draft}
        busy={busy}
        uploadDocument={uploadDocument}
        removeDocument={removeDocument}
      />
    );
  }

  return null;
}

type PageActionsProps = {
  busy: boolean;
  readOnly: boolean;
  step: IntakeStep;
  currentStepIndex: number;
  navigate: (step: IntakeStep) => void;
  save: (nextStep?: IntakeStep) => Promise<void>;
};

function PageActions({
  busy,
  readOnly,
  step,
  currentStepIndex,
  navigate,
  save
}: PageActionsProps) {
  const previousStep = steps[currentStepIndex - 1];
  const nextStep = steps[currentStepIndex + 1];

  return (
    <div className="actions">
      {previousStep && (
        <button
          className="button-secondary"
          onClick={() => navigate(previousStep)}
        >
          Back
        </button>
      )}
      <button disabled={busy || readOnly} onClick={() => void save(nextStep)}>
        {busy
          ? 'Saving…'
          : step === 'documents'
            ? 'Continue to review'
            : 'Save and continue'}
      </button>
    </div>
  );
}
