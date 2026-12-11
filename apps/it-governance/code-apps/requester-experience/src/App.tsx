import { useEffect, useState } from 'react';

import { getCurrentRoute } from './app/routes';
import { Confirmation } from './features/intake/Confirmation';
import { IntakeFlow } from './features/intake/IntakeFlow';
import { RequestDashboard } from './features/requests/RequestDashboard';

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

  if (route.name === 'confirmation') {
    return <Confirmation />;
  }

  if (route.name === 'intake') {
    return <IntakeFlow requestId={route.requestId} step={route.step} />;
  }

  return <RequestDashboard />;
}

export default App;
