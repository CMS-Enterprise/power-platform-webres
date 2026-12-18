import { useEffect, useState } from 'react';

import { getCurrentRoute } from './app/routes';
import { AppHeader } from './components/AppHeader';
import { Confirmation } from './features/intake/Confirmation';
import { IntakeFlow } from './features/intake/IntakeFlow';
import { GovernanceOverview } from './features/requests/GovernanceOverview';
import { LinkedSystems } from './features/requests/LinkedSystems';
import { RequestDashboard } from './features/requests/RequestDashboard';
import { RequestTypeSelection } from './features/requests/RequestTypeSelection';
import { GovernanceTaskList } from './features/requests/GovernanceTaskList';
import { RequestFeedback } from './features/requests/RequestFeedback';
import { BusinessCaseFlow } from './features/business-case/BusinessCaseFlow';
import { BusinessCaseConfirmation } from './features/business-case/BusinessCaseConfirmation';
import { GrtPreparation } from './features/requests/GrtPreparation';
import { GrbPreparation } from './features/requests/GrbPreparation';
import { RequestDecision } from './features/requests/RequestDecision';

import './App.css';

function App() {
  const [, setRouteVersion] = useState(0);

  useEffect(() => {
    function handleHashChange() {
      setRouteVersion(currentVersion => currentVersion + 1);
    }

    window.addEventListener('hashchange', handleHashChange);

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const route = getCurrentRoute();

  const page =
    route.name === 'confirmation' ? (
      <Confirmation requestId={route.requestId} />
    ) : route.name === 'governance-overview' ? (
      <GovernanceOverview requestId={route.requestId} />
    ) : route.name === 'linked-systems' ? (
      <LinkedSystems requestId={route.requestId} />
    ) : route.name === 'task-list' ? (
      <GovernanceTaskList requestId={route.requestId} />
    ) : route.name === 'feedback' ? (
      <RequestFeedback requestId={route.requestId} />
    ) : route.name === 'grt-preparation' ? (
      <GrtPreparation requestId={route.requestId} />
    ) : route.name === 'grb-preparation' ? (
      <GrbPreparation requestId={route.requestId} />
    ) : route.name === 'decision' ? (
      <RequestDecision requestId={route.requestId} />
    ) : route.name === 'business-case' ? (
      <BusinessCaseFlow requestId={route.requestId} step={route.step} />
    ) : route.name === 'business-case-confirmation' ? (
      <BusinessCaseConfirmation requestId={route.requestId} phase="draft" />
    ) : route.name === 'final-business-case' ? (
      <BusinessCaseFlow
        requestId={route.requestId}
        step={route.step}
        phase="final"
      />
    ) : route.name === 'final-business-case-confirmation' ? (
      <BusinessCaseConfirmation requestId={route.requestId} phase="final" />
    ) : route.name === 'request-type' ? (
      <RequestTypeSelection requestId={route.requestId} />
    ) : route.name === 'intake' ? (
      <IntakeFlow requestId={route.requestId} step={route.step} />
    ) : (
      <RequestDashboard />
    );

  return (
    <>
      <AppHeader />
      {page}
    </>
  );
}

export default App;
