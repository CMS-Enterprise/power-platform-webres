import { navigateToTaskList } from '../../app/routes';
import type { BusinessCasePhase } from '../../domain/businessCase';

export function BusinessCaseConfirmation({
  requestId,
  phase
}: {
  requestId: string;
  phase: BusinessCasePhase;
}) {
  return (
    <main className="shell confirmation">
      <div className="alert">
        <h1>
          Your {phase === 'final' ? 'Final' : 'Draft'} Business Case was
          submitted
        </h1>
        <p>
          The Governance Team will review it and contact you about next steps or
          requested changes.
        </p>
      </div>
      <button onClick={() => navigateToTaskList(requestId)}>
        Return to your governance task list
      </button>
    </main>
  );
}
