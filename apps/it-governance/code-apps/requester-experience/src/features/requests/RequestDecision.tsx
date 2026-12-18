import { useEffect, useState } from 'react';

import { navigateToTaskList } from '../../app/routes';
import { decisionRepository } from '../../data/decisionRepository';
import {
  decisionLabels,
  type RequestDecision as RequestDecisionData
} from '../../domain/decision';

function formatDate(value?: string) {
  if (!value) return 'Not available';

  return new Intl.DateTimeFormat(undefined, {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }).format(new Date(value));
}

export function RequestDecision({ requestId }: { requestId: string }) {
  const [decision, setDecision] = useState<RequestDecisionData>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    decisionRepository
      .get(requestId)
      .then(result => {
        if (active) setDecision(result);
      })
      .catch(loadError => {
        if (!active) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'The governance decision could not be loaded.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [requestId]);

  return (
    <main className="shell decision-page">
      <button
        className="button-link back-link"
        onClick={() => navigateToTaskList(requestId)}
      >
        ← Back to governance task list
      </button>

      <h1>Decision and next steps</h1>

      {loading ? (
        <div className="loading" aria-live="polite">
          <span className="spinner" /> Loading decision…
        </div>
      ) : error ? (
        <div className="alert alert-error" role="alert">
          <h2>We couldn’t load the decision</h2>
          <p>{error}</p>
        </div>
      ) : !decision?.decision ? (
        <div className="alert alert-info" role="status">
          <h2>A decision is not available yet</h2>
          <p>
            The Governance Team will update this request after completing its
            review.
          </p>
        </div>
      ) : (
        <DecisionContent decision={decision} />
      )}
    </main>
  );
}

function DecisionContent({ decision }: { decision: RequestDecisionData }) {
  if (!decision.decision) return null;

  return (
    <>
      <p className="lead">{decision.requestName || 'Draft request'}</p>

      <section className="decision-summary" aria-labelledby="decision-heading">
        <h2 id="decision-heading">{decisionLabels[decision.decision]}</h2>
        <dl className="summary-list">
          <dt>Decision date</dt>
          <dd>{formatDate(decision.decisionDate)}</dd>
          {decision.decisionReason && (
            <>
              <dt>Decision reason</dt>
              <dd className="preserve-lines">{decision.decisionReason}</dd>
            </>
          )}
        </dl>
      </section>

      {decision.decision === 'issue-lcid' && decision.lcid && (
        <section className="lcid-summary" aria-labelledby="lcid-heading">
          <h2 id="lcid-heading">Life Cycle ID</h2>
          <p className="lcid-value">{decision.lcid.value}</p>
          <dl className="summary-list">
            {decision.lcid.status && (
              <>
                <dt>Status</dt>
                <dd>
                  {decision.lcid.status === 'issued' ? 'Issued' : 'Expired'}
                </dd>
              </>
            )}
            <dt>Issued</dt>
            <dd>{formatDate(decision.lcid.issuedOn)}</dd>
            <dt>Expires</dt>
            <dd>{formatDate(decision.lcid.expiresOn)}</dd>
            {decision.lcid.scope && (
              <>
                <dt>Scope</dt>
                <dd className="preserve-lines">{decision.lcid.scope}</dd>
              </>
            )}
          </dl>
        </section>
      )}

      {decision.nextSteps && (
        <section aria-labelledby="next-steps-heading">
          <h2 id="next-steps-heading">Next steps</h2>
          <p className="preserve-lines">{decision.nextSteps}</p>
        </section>
      )}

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
    </>
  );
}
