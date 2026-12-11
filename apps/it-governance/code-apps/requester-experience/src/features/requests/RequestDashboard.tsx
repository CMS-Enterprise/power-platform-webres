import { useCallback, useEffect, useState } from 'react';

import { navigateToIntake } from '../../app/routes';
import { intakeRepository } from '../../data/intakeRepository';
import type { IntakeDraft } from '../../domain/intake';

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function RequestDashboard() {
  const [requests, setRequests] = useState<IntakeDraft[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      setRequests(await intakeRepository.list());
    } catch (loadError) {
      setError(getErrorMessage(loadError, 'Requests could not be loaded.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    void intakeRepository
      .list()
      .then(loadedRequests => {
        if (active) {
          setRequests(loadedRequests);
        }
      })
      .catch(loadError => {
        if (active) {
          setError(getErrorMessage(loadError, 'Requests could not be loaded.'));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  async function createRequest() {
    setCreating(true);
    setError('');

    try {
      const draft = await intakeRepository.create();
      navigateToIntake(draft.id, 'contact');
    } catch (createError) {
      setError(getErrorMessage(createError, 'A request could not be created.'));
    } finally {
      setCreating(false);
    }
  }

  return (
    <main className="shell">
      <header className="request-dashboard-header">
        <h1>IT Governance requests</h1>
        <p className="request-dashboard-lead">
          Request new Life Cycle IDs for your systems, services, or other
          contracts.
        </p>

        <div className="request-help-box">
          <p>You can make a request to:</p>
          <ul>
            <li>add a new system or service</li>
            <li>make major changes or updates</li>
            <li>re-compete a contract</li>
          </ul>
        </div>

        <p>
          If you are looking for help with Enterprise Architecture or the
          Navigator program, please get in touch with them directly at:{' '}
          <a href="mailto:EnterpriseArchitecture@cms.hhs.gov">
            EnterpriseArchitecture@cms.hhs.gov
          </a>
          .
        </p>
        <p>
          For all other questions, you can reach the CMS IT Governance team at:{' '}
          <a href="mailto:IT_Governance@cms.hhs.gov">
            IT_Governance@cms.hhs.gov
          </a>
          .
        </p>

        <button onClick={() => void createRequest()} disabled={creating}>
          {creating ? 'Creating…' : 'Start a new request'}
        </button>
      </header>

      {error && (
        <div className="alert alert-error" role="alert">
          <h2>We couldn’t complete that action</h2>
          <p>{error}</p>
          <button
            className="button-secondary"
            onClick={() => void loadRequests()}
          >
            Try again
          </button>
        </div>
      )}

      {loading && (
        <div className="loading" aria-live="polite">
          <span className="spinner" /> Loading requests…
        </div>
      )}

      {!loading && (
        <section className="request-list">
          <h2>My IT governance requests</h2>
          {requests.length === 0 ? (
            <div className="empty">
              <h3>You don’t have any requests yet</h3>
              <p>
                Start a request to tell the Governance Team about your project
                or idea.
              </p>
            </div>
          ) : (
            <RequestTable requests={requests} />
          )}
        </section>
      )}
    </main>
  );
}

function RequestTable({ requests }: { requests: IntakeDraft[] }) {
  return (
    <div className="request-table-wrapper">
      <table className="request-table">
        <thead>
          <tr>
            <th scope="col">Submission date</th>
            <th scope="col">Request name</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {requests.map(request => (
            <RequestTableRow request={request} key={request.id} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RequestTableRow({ request }: { request: IntakeDraft }) {
  const isSubmitted = Boolean(request.submittedOn);
  const destination = isSubmitted ? 'review' : 'contact';

  return (
    <tr>
      <td data-label="Submission date">
        {request.submittedOn
          ? new Date(request.submittedOn).toLocaleDateString()
          : 'Not submitted'}
      </td>
      <td data-label="Request name">
        <button
          type="button"
          className="request-name-link"
          onClick={() => navigateToIntake(request.id, destination)}
        >
          {request.name || 'Untitled request'}
        </button>
      </td>
      <td data-label="Status">
        {isSubmitted
          ? 'Intake Request submitted'
          : 'Intake Request in progress'}
      </td>
    </tr>
  );
}
