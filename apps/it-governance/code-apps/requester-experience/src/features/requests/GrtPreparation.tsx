import { navigateToTaskList } from '../../app/routes';

type GrtPreparationProps = {
  requestId: string;
};

const questionGroups = [
  {
    title: 'Capital Planning and Investment Control (CPIC)',
    questions: [
      'Have you conducted a cost/benefit analysis that includes all elements required by OMB?',
      'How long will the current technology likely last before you need to replace it with something else to perform the same function?',
      'Have you established performance measures regarding the desired business outcome of your project?',
      'Is your project aligned to any Agency Strategic Objectives or Agency Priority Goals?',
      'Is your project reflected under the appropriate investment in the CMS Portfolio Management Tool (PMT)?',
      'Is your project aligned and reflected under an acquisition strategy?'
    ]
  },
  {
    title: 'Enterprise Architecture and Data',
    questions: [
      'Have you checked whether the project capabilities already exist within CMS and, if so, whether the current system owner is willing to support your needs?',
      'Do you have a clearly identified Business Owner?',
      'What other CMS business processes, systems, or programs will you interact with?',
      'How many users would you have, and who are they?',
      'Do you align with Technical Reference Architecture guidelines?',
      'Does your project or system need access to CMS Enterprise Data, including PHI or PII, to meet program objectives?'
    ]
  },
  {
    title: 'Shared Services and Data Hosting',
    questions: [
      'Have you explored using one or more CMS shared services as part of your IT solution?',
      'Where are you hosting or planning to host your systems?',
      'What type of cloud service are you planning to use, such as IaaS, PaaS, or SaaS?'
    ]
  },
  {
    title: 'IT Security and Privacy',
    questions: [
      'Who is your ISSO and CRA? Have you been in contact with them?',
      'What safeguards will this solution use, such as FedRAMP or FISMA certification?',
      'Is there an existing or new FISMA system Authority to Operate (ATO) that will authorize this project?'
    ]
  }
];

export function GrtPreparation({ requestId }: GrtPreparationProps) {
  return (
    <main className="shell article-page">
      <button
        className="button-link back-link"
        onClick={() => navigateToTaskList(requestId)}
      >
        ← Back to governance task list
      </button>

      <h1>Prepare for the Governance Review Team meeting</h1>
      <p className="lead">
        Learn what to expect during and after the meeting, how to prepare, and
        what to bring with you.
      </p>

      <section>
        <h2>What to expect</h2>
        <ul>
          <li>
            Subject Matter Experts (SMEs) from various components will help you
            refine your Business Case. They will help ensure your team has
            considered viable alternatives, including pros, cons, estimated
            costs, technical feasibility, and implementation requirements.
          </li>
          <li>
            During the meeting, GRT SMEs will discuss your draft Business Case
            and provide feedback to you and the Governance Review Board about
            the alternative solutions you are considering.
          </li>
        </ul>
      </section>

      <section>
        <h2>Possible questions</h2>
        <p>
          The GRT SMEs may ask questions after you walk through your Business
          Case. Review these examples and be prepared to respond as they apply
          to your project.
        </p>
        {questionGroups.map(group => (
          <div className="article-question-group" key={group.title}>
            <h3>{group.title}</h3>
            <ul>
              {group.questions.map(question => (
                <li key={question}>{question}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section>
        <h2>What to bring</h2>
        <p>Have these items available at the GRT meeting:</p>
        <ul>
          <li>A copy of your Business Case.</li>
          <li>
            Any contracting materials you have, such as a Statement of Work or
            Performance Work Statement.
          </li>
          <li>
            Additional materials you would like to discuss, such as a concept
            diagram.
          </li>
        </ul>
      </section>

      <button onClick={() => navigateToTaskList(requestId)}>
        Return to governance task list
      </button>
    </main>
  );
}
