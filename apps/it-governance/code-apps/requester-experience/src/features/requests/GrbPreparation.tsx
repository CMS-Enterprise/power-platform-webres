import { navigateToTaskList } from '../../app/routes';

export function GrbPreparation({ requestId }: { requestId: string }) {
  return (
    <main className="shell article-page">
      <button
        className="button-link back-link"
        onClick={() => navigateToTaskList(requestId)}
      >
        ← Back to governance task list
      </button>

      <h1>Prepare for the Governance Review Board review</h1>
      <p className="lead">
        Learn what to expect, how to prepare, and what to have available for a
        standard meeting or asynchronous review.
      </p>

      <section>
        <h2>Who is part of the GRB?</h2>
        <h3>Voting members</h3>
        <p>
          CMS Budget Development Group Chairs and representatives bring subject
          matter and business knowledge to the review. They raise questions or
          concerns and record whether they believe the project should move
          forward.
        </p>
        <h3>Non-voting members</h3>
        <p>
          CMS’s Chief Financial Officer, Chief Information Officer, and Head of
          Contracting Activity contribute their expertise to the discussion.
        </p>
        <h3>Alternate voting members</h3>
        <p>
          When a voting member cannot participate, an alternate may take their
          place. Alternates may occasionally participate alongside the voting
          member in a non-voting role.
        </p>
      </section>

      <section>
        <h2>What to expect during the review</h2>
        <p>
          You will review your Business Case and explain how the project will
          benefit CMS programs. Be prepared to explain your cost calculations
          and assumptions and to discuss each proposed alternative’s pros and
          cons.
        </p>
        <div className="alert alert-warning">
          The review may include sensitive cost information. Do not include
          contractors unless they are needed to discuss the technical solution.
        </div>
      </section>

      <section>
        <h2>Types of GRB reviews</h2>
        <h3>Standard meeting</h3>
        <p>
          The project team presents at a regularly scheduled GRB meeting. The
          Governance Admin Team will work with you to select an available date.
        </p>
        <h3>Asynchronous review</h3>
        <p>
          The Governance Admin Team will help your team record its presentation
          and provide the slide deck or recording to the GRB. This format may be
          used when a project cannot fit the standard meeting schedule or has
          other requirements that make asynchronous review preferable.
        </p>
      </section>

      <section>
        <h2>Tips for the review</h2>
        <ul>
          <li>
            Highlight how the project benefits CMS and advances current
            priorities.
          </li>
          <li>
            Review the costs in your Business Case and identify the assumptions
            used to calculate them.
          </li>
          <li>
            Describe work with Subject Matter Expert groups so the GRB
            understands the project’s context and prior review.
          </li>
        </ul>
      </section>

      <section>
        <h2>What to have available</h2>
        <ul>
          <li>A copy of your Business Case.</li>
          <li>
            Contracting materials such as a Statement of Work or Performance
            Work Statement.
          </li>
          <li>
            Additional materials you want to discuss, such as a concept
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
