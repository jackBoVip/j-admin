/**
 * @file 路由装配视图。负责懒加载页面与在不同子应用之间切换。
 */
import { lazy, Suspense } from 'react';

import { Navigate, Route, Routes } from 'react-router-dom';

import type {
  AppManifest,
  ShellBridgeSnapshot as BridgeSnapshot,
} from '@j-admin/contracts';
import type { MicroAppMessage } from '@j-admin/micro-core';
import { appDefinitions } from '@j-admin/router';
import { dashboardTabKey } from '@j-admin/store';

/** Dashboard 页的懒加载组件。 */
const DashboardPage = lazy(async () => {
  const module = await import('@/pages/dashboard-page');
  return { default: module.DashboardPage };
});

/** 微应用宿主页的懒加载组件。 */
const MicroAppPage = lazy(async () => {
  const module = await import('@/pages/micro-app-page');
  return { default: module.MicroAppPage };
});

/** 路由加载占位（可区分是否嵌入渲染）。 */
function RouteFallback({ embedded = false }: { embedded?: boolean }) {
  return (
    <div
      className={embedded ? 'micro-app-host route-fallback' : 'route-fallback'}
    />
  );
}

/** RoutesView 属性。 */
interface RoutesViewProps {
  manifestRegistry: Record<string, AppManifest>;
  hostData: BridgeSnapshot;
  lastMessage: MicroAppMessage | undefined;
  tabsReloadVersionByKey: Record<string, number>;
  onMessageChange: (message: MicroAppMessage | undefined) => void;
}

/**
 * 路由视图组件。
 * @param manifestRegistry - 子应用清单注册表（用于按路由加载对应 manifest）。
 * @param hostData - 宿主侧桥接数据。
 * @param lastMessage - 子应用上报的最新消息（展示/透传用途）。
 * @param tabsReloadVersionByKey - 用于触发不同子应用重新装载的版本表。
 * @param onMessageChange - 子应用消息变更回调。
 * @returns 渲染后的路由树 UI。
 */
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
