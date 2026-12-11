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
      <header className="hero">
        <div>
          <p className="eyebrow">IT Governance</p>
          <h1>Your requests</h1>
          <p>
            Start a new IT Governance request or continue working on a saved
            draft.
          </p>
        </div>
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

      {!loading && requests.length === 0 && (
        <section className="empty">
          <h2>You don’t have any requests yet</h2>
          <p>
            Start a request to tell the Governance Team about your project or
            idea.
          </p>
        </section>
      )}

      {!loading && requests.length > 0 && (
        <section>
          <h2 className="section-title">Your IT Governance requests</h2>
          <div className="cards">
            {requests.map(request => (
              <RequestCard request={request} key={request.id} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

function RequestCard({ request }: { request: IntakeDraft }) {
  const isSubmitted = Boolean(request.submittedOn);
  const destination = isSubmitted ? 'review' : 'contact';

  return (
    <article className="card">
      <div>
        <span className={`tag ${isSubmitted ? 'tag-submitted' : ''}`}>
          {isSubmitted ? 'Submitted' : 'Draft'}
        </span>
        <h3>{request.name || 'Untitled request'}</h3>
        <p>
          Last updated{' '}
          {request.modifiedOn
            ? new Date(request.modifiedOn).toLocaleDateString()
            : 'recently'}
        </p>
      </div>
      <button
        className="button-secondary"
        onClick={() => navigateToIntake(request.id, destination)}
      >
        {isSubmitted ? 'View request' : 'Continue request'}
      </button>
    </article>
  );
}
