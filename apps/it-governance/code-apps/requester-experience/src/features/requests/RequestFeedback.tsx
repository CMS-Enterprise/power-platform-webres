import { useEffect, useState } from 'react';

import { navigateToTaskList } from '../../app/routes';
import { feedbackRepository } from '../../data/feedbackRepository';
import {
  feedbackTargetLabels,
  type RequestFeedbackItem
} from '../../domain/feedback';

type RequestFeedbackProps = {
  requestId: string;
};

function formatDate(value: string) {
  if (!value) return 'Date unavailable';

  return new Intl.DateTimeFormat(undefined, {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }).format(new Date(value));
}

export function RequestFeedback({ requestId }: RequestFeedbackProps) {
  const [feedback, setFeedback] = useState<RequestFeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    feedbackRepository
      .listForRequest(requestId)
      .then(items => {
        if (active) setFeedback(items);
      })
      .catch(loadError => {
        if (!active) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'Request feedback could not be loaded.'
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
    <main className="shell feedback-page">
      <button
        className="back-link"
        onClick={() => navigateToTaskList(requestId)}
      >
        ← Return to governance task list
      </button>
      <h1>Governance Team feedback</h1>

      {loading ? (
        <div className="loading" aria-live="polite">
          <span className="spinner" /> Loading feedback…
        </div>
      ) : error ? (
        <div className="alert alert-error" role="alert">
          <h2>We couldn’t load the feedback</h2>
          <p>{error}</p>
        </div>
      ) : feedback.length === 0 ? (
        <div className="alert" role="status">
          The Governance Team has not added feedback for this request.
        </div>
      ) : (
        <ol className="feedback-list">
          {feedback.map(item => (
            <li key={item.id} className="feedback-item">
              <h2>Edits requested</h2>
              <dl className="feedback-metadata">
                <div>
                  <dt>Date</dt>
                  <dd>{formatDate(item.createdOn)}</dd>
                </div>
                <div>
                  <dt>From</dt>
                  <dd>Governance Team</dd>
                </div>
              </dl>
              <div className="feedback-content">
                <h3>Edits requested for</h3>
                <p>{feedbackTargetLabels[item.target]}</p>
                {item.changesNeeded && (
                  <>
                    <h3>What changes are needed</h3>
                    <p className="preserve-lines">{item.changesNeeded}</p>
                  </>
                )}
                {item.additionalInformation && (
                  <>
                    <h3>Additional information</h3>
                    <p className="preserve-lines">
                      {item.additionalInformation}
                    </p>
                  </>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
