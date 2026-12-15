import { useState } from 'react';

import {
  navigateToDashboard,
  navigateToGovernanceOverview,
  navigateToLinkedSystems,
  navigateToTaskList
} from '../../app/routes';
import { intakeRepository } from '../../data/intakeRepository';
import type { IntakeRequestType } from '../../domain/intake';

type RequestTypeCard = {
  type: IntakeRequestType;
  heading: string;
  description: string;
  guidance: string[];
};

const requestTypeCards: RequestTypeCard[] = [
  {
    type: 'new',
    heading: 'Add a system, service, or project',
    description:
      'Any new project such as an IT system, service, or other business need is required to submit an IT Governance request and go through the IT Governance process in order to obtain a Life Cycle ID. A Life Cycle ID is the record of approval for your planned IT initiatives from a capital investment and planning perspective, and is a necessary step for all procurement activities at CMS.',
    guidance: [
      'I am starting a brand new services contract',
      'I am planning to build an entirely new IT system',
      'I am planning to develop an entirely new IT product such as an API or database',
      'I am starting another type of new project at CMS'
    ]
  },
  {
    type: 'recompete',
    heading: 'Re-compete with no changes or minor changes',
    description:
      'Projects and/or contracts that wish to continue operating must undergo a re-compete at regular intervals (often every 5 years). These projects must submit a new IT Governance request to obtain a new Life Cycle ID even if there are no significant changes to the scope of the contract. Re-compete requests may often take a faster and simpler route through the IT Governance process.',
    guidance: [
      'I am completing a standard re-compete with no significant changes to the contract or scope of work',
      'I am completing a re-compete with minor changes that will not significantly impact the IT spending or technical architecture of my system, service, or other project.'
    ]
  },
  {
    type: 'change',
    heading: 'Major changes to a system, service, or project',
    description:
      'Many IT systems at CMS undergo significant changes throughout their life cycle. Teams should complete a new IT Governance request when considering any significant changes to their IT system, service, or other project.',
    guidance: [
      'I am moving from a physical data center to the cloud',
      'I am making significant changes to my system’s platform or software products',
      'I am making significant new system integrations or connections',
      'My system, service, or project is changing its Major Function Alignment or the Data Categories it supports',
      'My system is undergoing a modernization effort',
      'I am building an entirely new UI for my system'
    ]
  }
];

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : 'The request could not be created.';
}

type RequestTypeSelectionProps = {
  requestId?: string;
};

export function RequestTypeSelection({ requestId }: RequestTypeSelectionProps) {
  const [creatingType, setCreatingType] = useState<IntakeRequestType | null>(
    null
  );
  const [error, setError] = useState('');

  async function startRequest(requestType: IntakeRequestType) {
    setCreatingType(requestType);
    setError('');

    try {
      const id = requestId ?? (await intakeRepository.create(requestType)).id;

      if (requestId) {
        await intakeRepository.updateRequestType(requestId, requestType);
        navigateToTaskList(requestId);
        return;
      }

      if (requestType === 'new') {
        navigateToGovernanceOverview(id);
      } else {
        navigateToLinkedSystems(id);
      }
    } catch (createError) {
      setError(getErrorMessage(createError));
      setCreatingType(null);
    }
  }

  return (
    <main className="shell request-type-page">
      <h1>Start an IT Governance request</h1>
      <p className="request-type-lead">What is this request for?</p>

      <button
        className="back-link"
        onClick={() =>
          requestId
            ? navigateToTaskList(requestId)
            : navigateToDashboard()
        }
      >
        ←{' '}
        {requestId
          ? 'Go back without changing the request type'
          : 'Go back without starting a request'}
      </button>

      {error && (
        <div className="alert alert-error" role="alert">
          <h2>We couldn’t start your request</h2>
          <p>{error}</p>
        </div>
      )}

      <div className="request-type-grid">
        {requestTypeCards.map(card => (
          <article className="request-type-card" key={card.type}>
            <h2>{card.heading}</h2>
            <p>{card.description}</p>
            <details>
              <summary>When should I choose this option?</summary>
              <ul>
                {card.guidance.map(item => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </details>
            <div className="request-type-card-footer">
              <button
                onClick={() => void startRequest(card.type)}
                disabled={creatingType !== null}
              >
                {creatingType === card.type ? 'Starting…' : 'Start'}
              </button>
            </div>
          </article>
        ))}
      </div>

      <section className="additional-services">
        <h2>Additional IT Governance services</h2>
        <button
          className="button-link"
          onClick={() => void startRequest('other')}
          disabled={creatingType !== null}
        >
          {creatingType === 'other'
            ? 'Starting…'
            : "Other (I don't see what I'm looking for) →"}
        </button>
      </section>
    </main>
  );
}
