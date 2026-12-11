import { navigateToDashboard } from '../app/routes';

export function AppHeader() {
  return (
    <header className="app-header">
      <button className="brand" onClick={navigateToDashboard}>
        IT Governance
      </button>
    </header>
  );
}
