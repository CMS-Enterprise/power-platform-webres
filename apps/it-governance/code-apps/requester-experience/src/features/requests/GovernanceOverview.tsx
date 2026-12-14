import {
  navigateToLinkedSystems,
  navigateToRequestType
} from '../../app/routes';

type GovernanceOverviewProps = {
  requestId: string;
};

const processSteps = [
  {
    heading: 'Fill out the Intake Request form',
    content:
      'Tell the Governance Admin Team about your project or idea and upload any existing documentation.'
  },
  {
    heading: 'Feedback from initial review',
    content:
      'The Governance Admin Team will review your Intake Request form and decide if it needs further governance. If it does, they’ll direct you to go through any additional steps of this governance process that are required, as outlined below.'
  },
  {
    heading: 'Prepare a Business Case',
    content:
      'Draft different solutions to your business need and document any corresponding costs involved for each solution.'
  },
  {
    heading: 'Attend the Governance Review Team (GRT) meeting',
    content:
      'Discuss your draft Business Case with the GRT. They may give you feedback and work with you to refine your Business Case before you share it with the GRB. If the GRT has any additional comments or feedback after the meeting, they may ask you to make additional updates to your Business Case.'
  },
  {
    heading: 'Submit your Business Case for final approval',
    content:
      'Update your Business Case based on any feedback or requirements from the GRT and submit it to the GRB.'
  },
  {
    heading: 'Get approval from the Governance Review Board (GRB)',
    content:
      'Depending on the complexity of your request and the costs involved, the Governance Admin Team may ask that you get approval from the GRB. This may be completed asynchronously, or they may ask you to present your Business Case at a GRB meeting. The GRB will discuss and make decisions based on your Intake Request, business need, Business Case, and recommendations from the GRT.'
  },
  {
    heading: 'Decision and next steps',
    content:
      'If your request is approved, you will receive a unique Life Cycle ID. If it is not approved, you will receive a set of next steps or concerns to address.'
  }
];

export function GovernanceOverview({ requestId }: GovernanceOverviewProps) {
  return (
    <main className="shell governance-overview">
      <h1>IT Governance request</h1>
      <div className="governance-request-type">
        <span>Add a system, service, or project</span>
        <button
          className="button-link"
          onClick={() => navigateToRequestType(requestId)}
        >
          Change request type
        </button>
      </div>

      <p className="governance-intro">
        The CMS IT Governance process connects you with the resources, people,
        and services you need to request a CMS Life Cycle ID and get approval
        for your project or IT expenditure. The Intake Request form is the first
        step and provides the Governance Admin Team with a brief budgetary,
        contractual, and conceptual overview of your project. After submission,
        a Governance Admin Team member will follow up regarding next steps.
        Below is an overview of the IT Governance process.
      </p>

      <section className="governance-benefits">
        <p>Working through this step-by-step process will help you:</p>
        <ul>
          <li>
            work with Governance Review Team (GRT) Subject Matter Experts (SMEs)
            to refine your Business Case
          </li>
          <li>justify your Business Case to the GRB</li>
          <li>
            complete or initiate any new requirements from the GRT and/or GRB
          </li>
          <li>
            get a Life Cycle ID (LCID) certifying compliance with HHS standards
            for IT investments to use on your acquisition documentation
          </li>
        </ul>
        <p>
          It may take up to 4 to 6 weeks to complete the IT Governance process
          and receive a decision from the GRB.
        </p>
      </section>

      <section className="governance-process">
        <h2>Steps in the governance process</h2>
        <details>
          <summary>Why does the governance process exist?</summary>
          <p>These steps make sure that:</p>
          <ul>
            <li>your request fits into current CMS IT strategy</li>
            <li>you avoid duplicating solutions that already exist at CMS</li>
            <li>
              you have considered a variety of solutions to meet your business
              need
            </li>
            <li>
              CMS continues to meet all required policies and remains compliant
            </li>
          </ul>
        </details>

        <ol className="governance-process-list">
          {processSteps.map(step => (
            <li key={step.heading}>
              <h3>{step.heading}</h3>
              <p>{step.content}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="governance-actions">
        <button
          className="button-secondary"
          onClick={() => navigateToRequestType(requestId)}
        >
          Back
        </button>
        <button onClick={() => navigateToLinkedSystems(requestId)}>
          Continue
        </button>
      </div>
    </main>
  );
}
