import React, { useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ErpProvider, useErp } from './context/ErpContext';
import { PublicSite } from './components/public/PublicSite';
import { OwnerLogin } from './components/erp/OwnerLogin';
import { ErpShell } from './components/erp/ErpShell';

function AppCoordinator() {
  const { isAuthorizedOwner, enterDemoMode } = useErp();
  const [view, setView] = useState<'public' | 'owner'>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1' || params.get('area') === 'admin'
      ? 'owner'
      : 'public';
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && !isAuthorizedOwner) {
      enterDemoMode();
    }
  }, [enterDemoMode, isAuthorizedOwner]);

  if (view === 'owner') {
    if (!isAuthorizedOwner) {
      return <OwnerLogin onBackToSite={() => setView('public')} />;
    }
    return <ErpShell onBackToSite={() => setView('public')} />;
  }

  return <PublicSite onOpenOwnerArea={() => setView('owner')} />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <ErpProvider>
        <AppCoordinator />
      </ErpProvider>
    </ErrorBoundary>
  );
}
