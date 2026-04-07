import { lazy, Suspense } from 'react';

import { Navigate, Route, Routes } from 'react-router-dom';

import type {
  AppManifest,
  ShellBridgeSnapshot as BridgeSnapshot,
} from '@j-admin/contracts';
import type { MicroAppMessage } from '@j-admin/micro-core';
import { appDefinitions } from '@j-admin/router';
import { dashboardTabKey } from '@j-admin/store';

const DashboardPage = lazy(async () => {
  const module = await import('@/pages/dashboard-page');
  return { default: module.DashboardPage };
});

const MicroAppPage = lazy(async () => {
  const module = await import('@/pages/micro-app-page');
  return { default: module.MicroAppPage };
});

function RouteFallback({ embedded = false }: { embedded?: boolean }) {
  return (
    <div
      className={embedded ? 'micro-app-host route-fallback' : 'route-fallback'}
    />
  );
}

interface RoutesViewProps {
  manifestRegistry: Record<string, AppManifest>;
  hostData: BridgeSnapshot;
  lastMessage: MicroAppMessage | undefined;
  tabsReloadVersionByKey: Record<string, number>;
  onMessageChange: (message: MicroAppMessage | undefined) => void;
}

export function RoutesView({
  manifestRegistry,
  hostData,
  lastMessage,
  tabsReloadVersionByKey,
  onMessageChange,
}: RoutesViewProps) {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route
        path="/dashboard"
        element={
          <Suspense fallback={<RouteFallback />}>
            <DashboardPage
              key={`${dashboardTabKey}:${tabsReloadVersionByKey[dashboardTabKey] ?? 0}`}
              lastMessage={lastMessage}
            />
          </Suspense>
        }
      />
      {appDefinitions.map((definition) => {
        const manifest = manifestRegistry[definition.name];
        const reloadVersion = tabsReloadVersionByKey[definition.name] ?? 0;

        return (
          <Route
            key={definition.name}
            path={`${definition.routeBase}/*`}
            element={
              <Suspense fallback={<RouteFallback embedded />}>
                <MicroAppPage
                  key={`${definition.name}:${reloadVersion}`}
                  manifest={manifest}
                  hostData={hostData}
                  reloadVersion={reloadVersion}
                  onMessageChange={onMessageChange}
                />
              </Suspense>
            }
          />
        );
      })}
    </Routes>
  );
}
