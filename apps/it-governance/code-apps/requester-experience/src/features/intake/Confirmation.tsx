import { navigateToDashboard } from '../../app/routes';

export function Confirmation() {
  return (
    <main className="confirmation">
      <div className="check">✓</div>
      <p className="eyebrow">Submission complete</p>
      <h1>Your Intake Request has been submitted</h1>
      <p>
        The Governance Team will review your request and contact you if they
        need more information.
      </p>
      <button onClick={navigateToDashboard}>Return to your requests</button>
    </main>
  );
}
