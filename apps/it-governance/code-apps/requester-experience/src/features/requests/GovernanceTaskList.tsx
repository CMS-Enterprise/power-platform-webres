import { useEffect, useState } from 'react';

import {
  navigateToDashboard,
  navigateToIntake,
  navigateToLinkedSystems,
  navigateToRequestType
} from '../../app/routes';
import { intakeRepository } from '../../data/intakeRepository';
import { linkedSystemsRepository } from '../../data/linkedSystemsRepository';
import { blankDraft, type IntakeDraft } from '../../domain/intake';
import {
  getIntakeTaskViewModel,
  getRequestTypeLabel
} from '../../domain/taskList';

type GovernanceTaskListProps = {
  requestId: string;
};

type LinkedSystemsSummary = {
  names: string[];
  doesNotSupportSystems: boolean;
};

const futureTasks = [
  {
    title: 'Feedback from initial review',
    description:
      'The Governance Team will review your Intake Request form and decide if it needs further governance. If it does, they’ll direct you to go through some or all of the remaining steps.'
  },
  {
    title: 'Prepare a draft Business Case',
    description:
      'Draft a Business Case to communicate your business need, possible solutions and their associated costs. The Governance Team will review it with you and determine whether you are ready for a GRT meeting or GRB review.'
  },
  {
    title: 'Attend the GRT meeting',
    description:
      'Meet with the Governance Review Team to discuss your draft Business Case and receive feedback. This will help you refine your Business Case further.'
  },
  {
    title: 'Submit your Business Case for final approval',
    description:
      'Update your Business Case based on feedback from the review meeting or Governance Team and submit it to the Governance Review Board.'
  },
  {
    title: 'Participate in GRB review',
    description:
      'The Governance Admin Team will determine whether your Governance Review Board review will happen during a meeting or asynchronously. The GRB will review your Business Case and recommendations from the GRT before making a decision.'
  },
  {
    title: 'Decision and next steps',
    description:
      'If your request is approved, you will receive a unique Life Cycle ID. If it is not approved, you will receive documented next steps or concerns to address in order to proceed.'
  }
];

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function formatDate(value?: string) {
  if (!value) return '';

  return new Intl.DateTimeFormat(undefined, {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }).format(new Date(value));
}

export function GovernanceTaskList({ requestId }: GovernanceTaskListProps) {
  const [draft, setDraft] = useState<IntakeDraft>(blankDraft(requestId));
  const [linkedSystems, setLinkedSystems] = useState<LinkedSystemsSummary>({
    names: [],
    doesNotSupportSystems: false
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadTaskList() {
      try {
        const [loadedDraft, linkedSystemData] = await Promise.all([
          intakeRepository.get(requestId),
          linkedSystemsRepository.load(requestId)
        ]);

        if (!active) return;

        setDraft(loadedDraft);
        setLinkedSystems({
          names: linkedSystemData.systems.map(system => system.systemName),
          doesNotSupportSystems: linkedSystemData.doesNotSupportSystems
        });
      } catch (loadError) {
        if (active) {
          setError(
            getErrorMessage(loadError, 'The governance task list could not be loaded.')
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadTaskList();

    return () => {
      active = false;
    };
  }, [requestId]);

  if (loading) {
    return (
      <main className="shell">
        <div className="loading" aria-live="polite">
          <span className="spinner" /> Loading governance task list…
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="shell">
        <div className="alert alert-error" role="alert">
          <h1>We couldn’t load this request</h1>
          <p>{error}</p>
          <button onClick={navigateToDashboard}>Return to your requests</button>
        </div>
      </main>
    );
  }

  const intakeTask = getIntakeTaskViewModel(draft);

  return (
    <main className="shell task-list-page">
      <header className="task-list-header">
        <h1>Governance task list</h1>
        <p className="task-list-request-name">{draft.name || 'Draft request'}</p>
        <div className="task-list-request-type">
          <span>{getRequestTypeLabel(draft.requestType)}</span>
          <button
            className="button-link"
            onClick={() => navigateToRequestType(requestId)}
          >
            Change request type
          </button>
        </div>
      </header>

      <div className="task-list-layout">
        <section aria-labelledby="governance-steps-heading">
          <h2 id="governance-steps-heading" className="visually-hidden">
            Steps in the governance process
          </h2>
          <ol className="governance-task-list">
            <li className="governance-task governance-task-active">
              <div className="governance-task-heading">
                <h3>Fill out the Intake Request form</h3>
                <div className="task-status-block">
                  <strong className="task-status">{intakeTask.statusLabel}</strong>
                  {intakeTask.dateValue && (
                    <span>
                      {intakeTask.dateLabel}: {formatDate(intakeTask.dateValue)}
                    </span>
                  )}
                </div>
              </div>
              <p>
                Tell the Governance Team about your project or idea and upload
                any existing documentation. This step lets CMS build context
                about your project and prepare for further discussions with your
                team.
              </p>
              {intakeTask.showEditsRequested && (
                <div className="alert alert-warning" role="status">
                  The Governance Team has requested edits to your initial request
                  form. Make the requested changes and resubmit your form.
                </div>
              )}
              <button
                onClick={() =>
                  navigateToIntake(requestId, intakeTask.destination)
                }
              >
                {intakeTask.actionLabel}
              </button>
            </li>

            {futureTasks.map(task => (
              <li className="governance-task governance-task-disabled" key={task.title}>
                <div className="governance-task-heading">
                  <h3>{task.title}</h3>
                  <strong className="task-status">Cannot start yet</strong>
                </div>
                <p>{task.description}</p>
              </li>
            ))}
          </ol>
        </section>

        <aside className="task-list-sidebar" aria-label="Request information">
          <button className="button-secondary" onClick={navigateToDashboard}>
            Save and exit
          </button>

          <section>
            <h2>Additional request information</h2>
            <h3>Linked CMS systems</h3>
            <LinkedSystemsSummary summary={linkedSystems} />
            <button
              className="button-link"
              onClick={() => navigateToLinkedSystems(requestId)}
            >
              Edit linked systems
            </button>
          </section>

          <section>
            <h2>Need help?</h2>
            <p>
              Contact the Governance Admin Team at{' '}
              <a href="mailto:IT_Governance@cms.hhs.gov">
                IT_Governance@cms.hhs.gov
              </a>
              .
            </p>
          </section>
        </aside>
      </div>
    </main>
  );
}

function LinkedSystemsSummary({ summary }: { summary: LinkedSystemsSummary }) {
  if (summary.names.length) {
    return (
      <ul className="task-linked-systems">
        {summary.names.map(name => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    );
  }

  return (
    <p>
      {summary.doesNotSupportSystems
        ? 'This request does not support or use an existing CMS system.'
        : 'No CMS systems have been added.'}
    </p>
  );
}
