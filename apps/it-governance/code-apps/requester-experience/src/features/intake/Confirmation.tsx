import { navigateToTaskList } from '../../app/routes';

type ConfirmationProps = {
  requestId: string;
};

export function Confirmation({ requestId }: ConfirmationProps) {
  return (
    <main className="confirmation">
      <div className="check">✓</div>
      <p className="eyebrow">Submission complete</p>
      <h1>Your Intake Request has been submitted</h1>
      <p>
        The Governance Team will review your request and contact you if they
        need more information.
      </p>
      <button onClick={() => navigateToTaskList(requestId)}>
        Return to your governance task list
      </button>
    </main>
  );
}
