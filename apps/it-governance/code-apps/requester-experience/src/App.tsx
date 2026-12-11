import { useEffect, useState } from 'react';

import { getCurrentRoute } from './app/routes';
import { AppHeader } from './components/AppHeader';
import { Confirmation } from './features/intake/Confirmation';
import { IntakeFlow } from './features/intake/IntakeFlow';
import { RequestDashboard } from './features/requests/RequestDashboard';
import { RequestTypeSelection } from './features/requests/RequestTypeSelection';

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
      <Confirmation />
    ) : route.name === 'request-type' ? (
      <RequestTypeSelection />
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
