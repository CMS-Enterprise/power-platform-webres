import { useEffect, useState } from 'react';

import {
  navigateToBusinessCase,
  navigateToBusinessCaseConfirmation,
  navigateToFeedback,
  navigateToFinalBusinessCase,
  navigateToFinalBusinessCaseConfirmation,
  navigateToTaskList
} from '../../app/routes';
import { ErrorSummary } from '../../components/form/ErrorSummary';
import { businessCaseRepository } from '../../data/businessCaseRepository';
import {
  blankBusinessCase,
  businessCaseSolutionLabels,
  businessCaseSolutionTypes,
  businessCaseSteps,
  isBusinessCaseEditable,
  validateFinalBusinessCase,
  validateBusinessCaseDescription,
  type BusinessCaseDraft,
  type BusinessCasePhase,
  type BusinessCaseSolutionDraft,
  type BusinessCaseSolutionType,
  type BusinessCaseStep
} from '../../domain/businessCase';

type BusinessCaseFlowProps = {
  requestId: string;
  step: BusinessCaseStep;
  phase?: BusinessCasePhase;
};

const stepTitles: Record<BusinessCaseStep, string> = {
  general: 'General request information',
  description: 'Request description',
  solutions: 'Alternative analysis',
  review: 'Review your Business Case'
};

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function BusinessCaseFlow({
  requestId,
  step,
  phase = 'draft'
}: BusinessCaseFlowProps) {
  const [draft, setDraft] = useState(blankBusinessCase(requestId));
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;

    businessCaseRepository
      .get(requestId, phase)
      .then(loadedDraft => {
        if (active) setDraft(loadedDraft);
      })
      .catch(loadError => {
        if (active) {
          setError(getErrorMessage(loadError, 'The Business Case could not be loaded.'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [requestId, phase]);

  function navigateToStep(nextStep: BusinessCaseStep) {
    if (phase === 'final') {
      navigateToFinalBusinessCase(requestId, nextStep);
    } else {
      navigateToBusinessCase(requestId, nextStep);
    }
  }

  async function save(nextStep?: BusinessCaseStep) {
    const allFinalErrors =
      phase === 'final' ? validateFinalBusinessCase(draft) : {};
    const validationErrors =
      phase === 'final'
        ? Object.fromEntries(
            Object.entries(allFinalErrors).filter(([key]) =>
              step === 'description'
                ? [
                    'businessNeed',
                    'collaborationNeeded',
                    'currentProcess',
                    'cmsBenefit',
                    'successCriteria',
                    'responseToGrtFeedback'
                  ].includes(key)
                : step === 'solutions'
                  ? businessCaseSolutionTypes.some(type =>
                      key.startsWith(`${type}-`)
                    )
                  : false
            )
          )
        : step === 'description'
          ? validateBusinessCaseDescription(draft)
          : {};
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length) {
      if (
        Object.keys(validationErrors).some(key =>
          ['requestName', 'requesterName', 'businessOwnerName'].includes(key)
        )
      ) {
        navigateToStep('general');
      } else if (
        Object.keys(validationErrors).some(key => !key.includes('-'))
      ) {
        navigateToStep('description');
      } else {
        navigateToStep('solutions');
      }
      window.setTimeout(
        () => document.getElementById('error-summary')?.focus(),
        0
      );
      return;
    }

    setBusy(true);
    setError('');
    try {
      await businessCaseRepository.save(draft, phase);
      setDraft(current => ({
        ...current,
        formState: current.formState === 100000002 ? 100000002 : 100000001
      }));
      if (nextStep) navigateToStep(nextStep);
    } catch (saveError) {
      setError(
        getErrorMessage(saveError, 'Your Business Case changes could not be saved.')
      );
    } finally {
      setBusy(false);
    }
  }

  async function submit() {
    const validationErrors =
      phase === 'final' ? validateFinalBusinessCase(draft) : {};
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) {
      if (
        Object.keys(validationErrors).some(key =>
          ['requestName', 'requesterName', 'businessOwnerName'].includes(key)
        )
      ) {
        navigateToStep('general');
      } else if (
        Object.keys(validationErrors).some(key => !key.includes('-'))
      ) {
        navigateToStep('description');
      } else {
        navigateToStep('solutions');
      }
      window.setTimeout(
        () => document.getElementById('error-summary')?.focus(),
        0
      );
      return;
    }

    setBusy(true);
    setError('');
    try {
      await businessCaseRepository.submit(draft, phase);
      if (phase === 'final') {
        navigateToFinalBusinessCaseConfirmation(requestId);
      } else {
        navigateToBusinessCaseConfirmation(requestId);
      }
    } catch (submitError) {
      setError(
        getErrorMessage(
          submitError,
          `Your ${phase === 'final' ? 'Final' : 'Draft'} Business Case could not be submitted.`
        )
      );
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <main className="shell">
        <div className="loading" aria-live="polite">
          <span className="spinner" /> Loading your Business Case…
        </div>
      </main>
    );
  }

  if (error && !draft.requestName) {
    return (
      <main className="shell">
        <div className="alert alert-error" role="alert">
          <h1>We couldn’t load this Business Case</h1>
          <p>{error}</p>
          <button onClick={() => navigateToTaskList(requestId)}>
            Return to governance task list
          </button>
        </div>
      </main>
    );
  }

  const editable = isBusinessCaseEditable(draft, phase);
  const currentIndex = businessCaseSteps.indexOf(step);

  return (
    <div className="layout business-case-layout">
      <aside>
        <button
          className="back-link"
          onClick={() => navigateToTaskList(requestId)}
        >
          ← Governance task list
        </button>
        <p className="step-label">
          {phase === 'final' ? 'Final' : 'Draft'} Business Case
        </p>
        <p className="intake-step-count">
          Step {currentIndex + 1} of {businessCaseSteps.length}
        </p>
        <p className="intake-step-title">{stepTitles[step]}</p>
        <progress
          aria-label={`${phase === 'final' ? 'Final' : 'Draft'} Business Case: step ${currentIndex + 1} of ${businessCaseSteps.length}`}
          max={businessCaseSteps.length}
          value={currentIndex + 1}
        />
      </aside>

      <main className="form-main">
        {!editable && (
          <div className="alert" role="status">
            This Business Case is not currently editable.
          </div>
        )}
        {draft.formState === 100000002 && (
          <div className="alert alert-warning" role="status">
            <strong>The Governance Team requested changes.</strong>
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

        <fieldset className="page-fieldset" disabled={!editable || busy}>
          <BusinessCasePage
            draft={draft}
            setDraft={setDraft}
            errors={errors}
            phase={phase}
            step={step}
            busy={busy}
            submit={() => void submit()}
          />
        </fieldset>

        <BusinessCaseActions
          busy={busy}
          editable={editable}
          step={step}
          currentIndex={currentIndex}
          save={save}
          navigateToStep={navigateToStep}
        />
      </main>
    </div>
  );
}

type BusinessCasePageProps = {
  draft: BusinessCaseDraft;
  setDraft: (draft: BusinessCaseDraft) => void;
  errors: Record<string, string>;
  phase: BusinessCasePhase;
  step: BusinessCaseStep;
  busy: boolean;
  submit: () => void;
};

function BusinessCasePage({
  draft,
  setDraft,
  errors,
  phase,
  step,
  busy,
  submit
}: BusinessCasePageProps) {
  if (step === 'general') {
    return <GeneralInformation draft={draft} errors={errors} />;
  }
  if (step === 'description') {
    return (
      <BusinessCaseDescription
        draft={draft}
        setDraft={setDraft}
        errors={errors}
        phase={phase}
      />
    );
  }
  if (step === 'solutions') {
    return (
      <BusinessCaseSolutions
        draft={draft}
        setDraft={setDraft}
        phase={phase}
        errors={errors}
      />
    );
  }
  return (
    <BusinessCaseReview
      draft={draft}
      busy={busy}
      phase={phase}
      submit={submit}
    />
  );
}

function GeneralInformation({
  draft,
  errors
}: {
  draft: BusinessCaseDraft;
  errors: Record<string, string>;
}) {
  return (
    <>
      <h1>General request information</h1>
      <p className="lead">
        This information comes from your Intake Request. Return to the task list
        and request an Intake edit if it needs to change.
      </p>
      <dl className="summary-list">
        <dt>Request name</dt>
        <dd id="requestName">{draft.requestName || 'Not provided'}</dd>
        <dt>Project acronym</dt>
        <dd>{draft.acronym || 'Not provided'}</dd>
        <dt>Requester</dt>
        <dd id="requesterName">{draft.requesterName || 'Not provided'}</dd>
        <dt>Business owner</dt>
        <dd id="businessOwnerName">
          {draft.businessOwnerName || 'Not provided'}
        </dd>
      </dl>
      {Object.keys(errors).some(key =>
        ['requestName', 'requesterName', 'businessOwnerName'].includes(key)
      ) && (
        <div className="alert alert-warning" role="status">
          Complete the missing contact information on the Intake Request before
          submitting the Final Business Case.
        </div>
      )}
    </>
  );
}

type NarrativeField = {
  key: keyof Pick<
    BusinessCaseDraft,
    | 'businessNeed'
    | 'collaborationNeeded'
    | 'currentProcess'
    | 'cmsBenefit'
    | 'successCriteria'
    | 'responseToGrtFeedback'
  >;
  label: string;
  help: string;
  required: boolean;
};

const narrativeFields: NarrativeField[] = [
  {
    key: 'businessNeed',
    label: 'What is the business or user need?',
    help: 'Include mandates, expected benefits, relevant deadlines, and the benefits of developing an IT solution.',
    required: false
  },
  {
    key: 'collaborationNeeded',
    label: 'What internal or external collaboration will be needed?',
    help: 'Provide a brief summary of the collaborations you anticipate needing.',
    required: false
  },
  {
    key: 'currentProcess',
    label: 'Describe the current process or solution.',
    help: 'Include software products and costs such as services, software, and operations and maintenance.',
    required: false
  },
  {
    key: 'cmsBenefit',
    label: 'How will CMS benefit?',
    help: 'Include mission and strategic alignment, efficiencies or cost savings, and reduced risk.',
    required: false
  },
  {
    key: 'successCriteria',
    label: 'How will you determine success?',
    help: 'Describe measurable performance indicators and improved business outcomes.',
    required: false
  },
  {
    key: 'responseToGrtFeedback',
    label: 'How will you implement GRT feedback?',
    help: 'Leave this blank until after a GRT meeting. Enter N/A if no meeting or recommendations were provided.',
    required: false
  }
];

function BusinessCaseDescription({
  draft,
  setDraft,
  errors,
  phase
}: Omit<BusinessCasePageProps, 'step' | 'busy' | 'submit'>) {
  return (
    <>
      <h1>Request description</h1>
      <p className="required-note">
        Fields marked with an asterisk (<span>*</span>) are required.
      </p>
      {narrativeFields.map(field => (
        <div
          className={`field ${errors[field.key] ? 'field-error' : ''}`}
          key={field.key}
        >
          <label htmlFor={field.key}>
            {field.label}{' '}
            {(field.required || phase === 'final') && (
              <span className="required">*</span>
            )}
          </label>
          <div className="hint" id={`${field.key}-help`}>
            {field.help}
          </div>
          {errors[field.key] && (
            <p className="error-text" id={`${field.key}-error`}>
              {errors[field.key]}
            </p>
          )}
          <textarea
            id={field.key}
            rows={6}
            maxLength={2000}
            value={draft[field.key]}
            aria-describedby={`${field.key}-help${
              errors[field.key] ? ` ${field.key}-error` : ''
            }`}
            onChange={event =>
              setDraft({ ...draft, [field.key]: event.target.value })
            }
          />
        </div>
      ))}
    </>
  );
}

function BusinessCaseSolutions({
  draft,
  setDraft,
  phase,
  errors
}: Pick<BusinessCasePageProps, 'draft' | 'setDraft' | 'phase' | 'errors'>) {
  function updateSolution(
    type: BusinessCaseSolutionType,
    changes: Partial<BusinessCaseSolutionDraft>
  ) {
    setDraft({
      ...draft,
      solutions: {
        ...draft.solutions,
        [type]: { ...draft.solutions[type], ...changes }
      }
    });
  }

  return (
    <>
      <h1>Alternative analysis</h1>
      <p className="lead">
        Compare your preferred approach with other viable solutions.
        {phase === 'draft'
          ? ' Draft Business Cases may be saved before every field is complete.'
          : ' Complete every required question for all three solutions before submitting.'}
      </p>
      <div className="solution-list">
        {businessCaseSolutionTypes.map(type => (
          <SolutionFields
            key={type}
            solution={draft.solutions[type]}
            update={changes => updateSolution(type, changes)}
            errors={errors}
            required={phase === 'final'}
          />
        ))}
      </div>
    </>
  );
}

function SolutionFields({
  solution,
  update,
  errors,
  required
}: {
  solution: BusinessCaseSolutionDraft;
  update: (changes: Partial<BusinessCaseSolutionDraft>) => void;
  errors: Record<string, string>;
  required: boolean;
}) {
  function updateCost(index: number, value: string) {
    const costs = [...solution.yearCosts] as BusinessCaseSolutionDraft['yearCosts'];
    costs[index] = value;
    update({ yearCosts: costs });
  }

  const errorFor = (field: string) => errors[`${solution.type}-${field}`];
  const requiredMark = required ? <span className="required"> *</span> : null;

  return (
    <section className="solution-card">
      <h2>{businessCaseSolutionLabels[solution.type]}</h2>
      <div className="field">
        <label htmlFor={`${solution.type}-title`}>
          Solution title{requiredMark}
        </label>
        <input
          id={`${solution.type}-title`}
          maxLength={100}
          value={solution.title}
          aria-invalid={Boolean(errorFor('title'))}
          onChange={event => update({ title: event.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor={`${solution.type}-summary`}>
          Solution summary{requiredMark}
        </label>
        <div className="hint">
          Include the proposed technology, implementation approach, costs, and
          potential acquisition approach.
        </div>
        <textarea
          id={`${solution.type}-summary`}
          rows={5}
          maxLength={4000}
          value={solution.summary}
          aria-invalid={Boolean(errorFor('summary'))}
          onChange={event => update({ summary: event.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor={`${solution.type}-acquisition`}>
          Acquisition approach{requiredMark}
        </label>
        <textarea
          id={`${solution.type}-acquisition`}
          rows={4}
          value={solution.acquisitionApproach}
          aria-invalid={Boolean(errorFor('acquisition'))}
          onChange={event =>
            update({ acquisitionApproach: event.target.value })
          }
        />
      </div>
      <div className="two-col">
        <div className="field">
          <label htmlFor={`${solution.type}-award`}>
            Target contract award
          </label>
          <input
            id={`${solution.type}-award`}
            type="date"
            value={solution.targetContractAward}
            onChange={event =>
              update({ targetContractAward: event.target.value })
            }
          />
        </div>
        <div className="field">
          <label htmlFor={`${solution.type}-completion`}>
            Target development completion
          </label>
          <input
            id={`${solution.type}-completion`}
            type="date"
            value={solution.targetDevelopmentCompletion}
            onChange={event =>
              update({ targetDevelopmentCompletion: event.target.value })
            }
          />
        </div>
      </div>
      <fieldset
        className={`field ${errorFor('security-approved') ? 'field-error' : ''}`}
        id={`${solution.type}-security-approved`}
      >
        <legend>
          Is this solution approved by IT Security for use at CMS?{requiredMark}
        </legend>
        <div className="hint">
          This includes FedRAMP or FISMA approval and solutions within the CMS
          cloud enclave.
        </div>
        {(['yes', 'no'] as const).map(value => (
          <label className="radio-option" key={value}>
            <input
              type="radio"
              name={`${solution.type}-security-approved`}
              checked={solution.securityApproved === value}
              onChange={() =>
                update({
                  securityApproved: value,
                  securityReviewStatus:
                    value === 'yes' ? '' : solution.securityReviewStatus
                })
              }
            />
            {value === 'yes' ? 'Yes' : 'No'}
          </label>
        ))}
      </fieldset>
      {solution.securityApproved === 'no' && (
        <fieldset
          className={`field field-indent ${errorFor('security-review') ? 'field-error' : ''}`}
          id={`${solution.type}-security-review`}
        >
          <legend>
            Is it in the process of getting approved?{requiredMark}
          </legend>
          <div className="hint">
            Obtaining CMS approval can be lengthy. Solutions without approval
            may lead to longer project timelines.
          </div>
          {[
            ['YES', 'Yes'],
            ['NO', 'No'],
            ['NOT_SURE', "I'm not sure"]
          ].map(([value, label]) => (
            <label className="radio-option" key={value}>
              <input
                type="radio"
                name={`${solution.type}-security-review`}
                checked={solution.securityReviewStatus === value}
                onChange={() =>
                  update({
                    securityReviewStatus:
                      value as BusinessCaseSolutionDraft['securityReviewStatus']
                  })
                }
              />
              {label}
            </label>
          ))}
        </fieldset>
      )}
      <div className="field">
        <label htmlFor={`${solution.type}-zero-trust`}>
          Identify your project's alignment with Zero Trust principles
          {requiredMark}
        </label>
        <div className="hint">
          Learn more at https://security.cms.gov/learn/zero-trust.
        </div>
        <textarea
          id={`${solution.type}-zero-trust`}
          rows={4}
          value={solution.zeroTrustAlignment}
          aria-invalid={Boolean(errorFor('zero-trust'))}
          onChange={event => update({ zeroTrustAlignment: event.target.value })}
        />
      </div>
      <fieldset
        className={`field ${errorFor('hosting') ? 'field-error' : ''}`}
        id={`${solution.type}-hosting`}
      >
        <legend>Do you need to host your solution?{requiredMark}</legend>
        {[
          ['cloud', 'Yes, in the cloud (AWS, Azure, etc.)'],
          ['data-center', 'Yes, at a data center'],
          ['none', 'No, hosting is not needed']
        ].map(([value, label]) => (
          <label className="radio-option" key={value}>
            <input
              type="radio"
              name={`${solution.type}-hosting`}
              checked={solution.hostingType === value}
              onChange={() =>
                update({
                  hostingType:
                    value as BusinessCaseSolutionDraft['hostingType'],
                  hostingLocation:
                    value === 'none' ? '' : solution.hostingLocation,
                  cloudStrategy:
                    value === 'cloud' ? solution.cloudStrategy : '',
                  cloudServiceType:
                    value === 'cloud' ? solution.cloudServiceType : ''
                })
              }
            />
            {label}
          </label>
        ))}
      </fieldset>
      {(solution.hostingType === 'cloud' ||
        solution.hostingType === 'data-center') && (
        <div className="field field-indent">
          <label htmlFor={`${solution.type}-hosting-location`}>
            {solution.hostingType === 'cloud'
              ? 'Where are you planning to host?'
              : 'Which data center do you plan to host it at?'}
            {requiredMark}
          </label>
          <input
            id={`${solution.type}-hosting-location`}
            value={solution.hostingLocation}
            aria-invalid={Boolean(errorFor('hosting-location'))}
            onChange={event => update({ hostingLocation: event.target.value })}
          />
        </div>
      )}
      {solution.hostingType === 'cloud' && (
        <div className="field-indent">
          <div className="field">
            <label htmlFor={`${solution.type}-cloud-strategy`}>
              What is your cloud or cloud migration strategy, and how will you
              implement it?
              {requiredMark}
            </label>
            <textarea
              id={`${solution.type}-cloud-strategy`}
              rows={4}
              value={solution.cloudStrategy}
              aria-invalid={Boolean(errorFor('cloud-strategy'))}
              onChange={event => update({ cloudStrategy: event.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor={`${solution.type}-cloud-service`}>
              What type of cloud service are you planning to use (IaaS, PaaS,
              SaaS, etc.)?
              {requiredMark}
            </label>
            <input
              id={`${solution.type}-cloud-service`}
              value={solution.cloudServiceType}
              aria-invalid={Boolean(errorFor('cloud-service'))}
              onChange={event =>
                update({ cloudServiceType: event.target.value })
              }
            />
          </div>
        </div>
      )}
      <div className="field">
        <label htmlFor={`${solution.type}-user-interface`}>
          Will your solution have a user interface, be public facing, or
          involve outside customers?
          {requiredMark}
        </label>
        <textarea
          id={`${solution.type}-user-interface`}
          rows={3}
          value={solution.hasUserInterface}
          aria-invalid={Boolean(errorFor('user-interface'))}
          onChange={event => update({ hasUserInterface: event.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor={`${solution.type}-training`}>
          Will any workforce training requirements arise as a result of this
          solution?
          {requiredMark}
        </label>
        <textarea
          id={`${solution.type}-training`}
          rows={3}
          value={solution.workforceTrainingRequirements}
          aria-invalid={Boolean(errorFor('training'))}
          onChange={event =>
            update({ workforceTrainingRequirements: event.target.value })
          }
        />
      </div>
      <div className="two-col">
        <div className="field">
          <label htmlFor={`${solution.type}-pros`}>Pros{requiredMark}</label>
          <textarea
            id={`${solution.type}-pros`}
            rows={5}
            value={solution.pros}
            aria-invalid={Boolean(errorFor('pros'))}
            onChange={event => update({ pros: event.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor={`${solution.type}-cons`}>Cons{requiredMark}</label>
          <textarea
            id={`${solution.type}-cons`}
            rows={5}
            value={solution.cons}
            aria-invalid={Boolean(errorFor('cons'))}
            onChange={event => update({ cons: event.target.value })}
          />
        </div>
      </div>
      <fieldset className="solution-costs">
        <legend>Estimated lifecycle cost</legend>
        <div className="solution-cost-grid">
          {solution.yearCosts.map((cost, index) => (
            <div className="field" key={`${solution.type}-year-${index + 1}`}>
              <label htmlFor={`${solution.type}-year-${index + 1}`}>
                Year {index + 1}
                {requiredMark}
              </label>
              <input
                id={`${solution.type}-year-${index + 1}`}
                type="number"
                min="0"
                step="0.01"
                value={cost}
                aria-invalid={Boolean(errorFor(`year-${index + 1}`))}
                onChange={event => updateCost(index, event.target.value)}
              />
            </div>
          ))}
        </div>
      </fieldset>
      <div className="field">
        <label htmlFor={`${solution.type}-cost-impact`}>
          Cost savings or avoidance
          {requiredMark}
        </label>
        <textarea
          id={`${solution.type}-cost-impact`}
          rows={4}
          value={solution.costImpact}
          aria-invalid={Boolean(errorFor('cost-impact'))}
          onChange={event => update({ costImpact: event.target.value })}
        />
      </div>
    </section>
  );
}

function BusinessCaseReview({
  draft,
  busy,
  phase,
  submit
}: {
  draft: BusinessCaseDraft;
  busy: boolean;
  phase: BusinessCasePhase;
  submit: () => void;
}) {
  const sections = narrativeFields.filter(
    field => field.required || draft[field.key]
  );
  return (
    <>
      <h1>Review your Draft Business Case</h1>
      <p className="lead">
        Review your Business Case before submitting it to the Governance Admin
        Team for {phase === 'final' ? 'final approval' : 'initial review'}.
      </p>
      {sections.map(field => (
        <section className="review-section" key={field.key}>
          <h2>{field.label}</h2>
          <p className="preserve-lines">{draft[field.key] || 'Not provided'}</p>
        </section>
      ))}
      <section className="review-section">
        <h2>Solutions</h2>
        {businessCaseSolutionTypes.map(type => {
          const solution = draft.solutions[type];
          const hosting = {
            cloud: 'Yes, in the cloud',
            'data-center': 'Yes, at a data center',
            none: 'No hosting needed',
            '': 'Not provided'
          }[solution.hostingType];
          const costs = solution.yearCosts
            .map((cost, index) => (cost ? `Year ${index + 1}: $${cost}` : ''))
            .filter(Boolean)
            .join('\n');
          const details = [
            ['Solution title', solution.title],
            ['Solution summary', solution.summary],
            ['Acquisition approach', solution.acquisitionApproach],
            ['Target contract award', solution.targetContractAward],
            [
              'Target development completion',
              solution.targetDevelopmentCompletion
            ],
            [
              'Approved by IT Security',
              solution.securityApproved === 'yes'
                ? 'Yes'
                : solution.securityApproved === 'no'
                  ? 'No'
                  : ''
            ],
            [
              'Security approval in progress',
              solution.securityApproved === 'no'
                ? {
                    YES: 'Yes',
                    NO: 'No',
                    NOT_SURE: "I'm not sure",
                    '': ''
                  }[solution.securityReviewStatus]
                : ''
            ],
            ['Zero Trust alignment', solution.zeroTrustAlignment],
            ['Hosting', hosting],
            ['Hosting location', solution.hostingLocation],
            ['Cloud strategy', solution.cloudStrategy],
            ['Cloud service type', solution.cloudServiceType],
            ['User interface and customers', solution.hasUserInterface],
            [
              'Workforce training requirements',
              solution.workforceTrainingRequirements
            ],
            ['Pros', solution.pros],
            ['Cons', solution.cons],
            ['Estimated lifecycle cost', costs],
            ['Cost savings or avoidance', solution.costImpact]
          ].filter(([, value]) => value);

          return (
            <div key={type} className="review-solution">
              <h3>{businessCaseSolutionLabels[type]}</h3>
              {details.length ? (
                <dl className="review-list">
                  {details.map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd className="preserve-lines">{value}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p>Not provided</p>
              )}
            </div>
          );
        })}
      </section>
      <button
        className="button-large"
        disabled={busy || !isBusinessCaseEditable(draft, phase)}
        onClick={submit}
      >
        {busy
          ? 'Submitting…'
          : `Submit ${phase === 'final' ? 'Final' : 'Draft'} Business Case`}
      </button>
    </>
  );
}

type BusinessCaseActionsProps = {
  busy: boolean;
  editable: boolean;
  step: BusinessCaseStep;
  currentIndex: number;
  save: (nextStep?: BusinessCaseStep) => Promise<void>;
  navigateToStep: (step: BusinessCaseStep) => void;
};

function BusinessCaseActions({
  busy,
  editable,
  step,
  currentIndex,
  save,
  navigateToStep
}: BusinessCaseActionsProps) {
  const previousStep = businessCaseSteps[currentIndex - 1];
  const nextStep = businessCaseSteps[currentIndex + 1];
  if (step === 'review') return null;

  return (
    <div className="actions business-case-actions">
      <div>
        {previousStep && (
          <button
            className="button-secondary"
            onClick={() => navigateToStep(previousStep)}
          >
            Back
          </button>
        )}
      </div>
      <button
        disabled={busy || !editable}
        onClick={() => void save(nextStep)}
      >
        {busy ? 'Saving…' : 'Save and continue'}
      </button>
    </div>
  );
}
