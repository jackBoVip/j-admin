/**
 * @file 路由装配视图。负责动态路由守卫、错误态与子应用页面切换。
 */
import { lazy, Suspense, useMemo } from 'react';

import { Button, Space } from 'antd';
import { useTranslation } from 'react-i18next';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';

import type {
  AppManifest,
  RouteKey,
  ShellBridgeSnapshot as BridgeSnapshot,
} from '@j-admin/contracts';
import type { MicroAppMessage } from '@j-admin/micro-core';
import { dashboardTabKey } from '@j-admin/store';
import { findMenuValidationIssueByPath, routeRegistry } from '@j-admin/router';
import type { MenuValidationIssue } from '@j-admin/router';
import { PageStatus } from '@j-admin/ui';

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

function resolveFirstAccessiblePath(accessibleRouteKeys: RouteKey[]) {
  const accessibleRouteKeySet = new Set(accessibleRouteKeys);

  return (
    routeRegistry.find((route) => accessibleRouteKeySet.has(route.key))?.path ??
    '/dashboard'
  );
}

function RouteStatePage({
  title,
  description,
  primaryAction,
  secondaryAction,
}: {
  title: string;
  description: string;
  primaryAction?: {
    label: string;
    onClick: () => void;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
}) {
  return (
    <PageStatus
      title={title}
      description={description}
      extra={
        primaryAction || secondaryAction ? (
          <Space wrap style={{ justifyContent: 'center' }}>
            {primaryAction ? (
              <Button type="primary" onClick={primaryAction.onClick}>
                {primaryAction.label}
              </Button>
            ) : null}
            {secondaryAction ? (
              <Button onClick={secondaryAction.onClick}>
                {secondaryAction.label}
              </Button>
            ) : null}
          </Space>
        ) : undefined
      }
    />
  );
}

function ForbiddenPage({ fallbackPath }: { fallbackPath: string }) {
  const { t } = useTranslation(['common']);
  const navigate = useNavigate();

  return (
    <RouteStatePage
      title={t('common:forbiddenTitle')}
      description={t('common:forbiddenSubtitle')}
      primaryAction={{
        label: t('common:backToFirstPage'),
        onClick: () => {
          navigate(fallbackPath, { replace: true });
        },
      }}
      secondaryAction={{
        label: t('common:backToHome'),
        onClick: () => {
          navigate('/dashboard', { replace: true });
        },
      }}
    />
  );
}

function ConfigErrorPage({ fallbackPath }: { fallbackPath: string }) {
  const { t } = useTranslation(['common']);
  const navigate = useNavigate();

  return (
    <RouteStatePage
      title={t('common:configErrorTitle')}
      description={t('common:configErrorSubtitle')}
      primaryAction={{
        label: t('common:backToFirstPage'),
        onClick: () => {
          navigate(fallbackPath, { replace: true });
        },
      }}
      secondaryAction={{
        label: t('common:backToHome'),
        onClick: () => {
          navigate('/dashboard', { replace: true });
        },
      }}
    />
  );
}

function NotFoundPage() {
  const { t } = useTranslation(['common']);
  const navigate = useNavigate();

  return (
    <RouteStatePage
      title={t('common:notFoundTitle')}
      description={t('common:notFoundSubtitle')}
      primaryAction={{
        label: t('common:backToHome'),
        onClick: () => {
          navigate('/dashboard', { replace: true });
        },
      }}
    />
  );
}

function NavigationLoadErrorPage({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation(['common']);
  const navigate = useNavigate();

  return (
    <RouteStatePage
      title={t('common:navigationLoadErrorTitle')}
      description={t('common:navigationLoadErrorSubtitle')}
      primaryAction={{
        label: t('common:retry'),
        onClick: onRetry,
      }}
      secondaryAction={{
        label: t('common:backToHome'),
        onClick: () => {
          navigate('/dashboard', { replace: true });
        },
      }}
    />
  );
}

/** RoutesView 属性。 */
interface RoutesViewProps {
  manifestRegistry: Record<string, AppManifest>;
  hostData: BridgeSnapshot;
  lastMessage: MicroAppMessage | undefined;
  tabsReloadVersionByKey: Record<string, number>;
  accessibleRouteKeys: RouteKey[];
  menuValidationIssues: MenuValidationIssue[];
  navigationState: 'loading' | 'ready' | 'error';
  onMessageChange: (message: MicroAppMessage | undefined) => void;
  onRetryNavigation: () => void;
}

/**
 * 路由视图组件。
 * @param manifestRegistry - 子应用清单注册表。
 * @param hostData - 宿主侧桥接数据。
 * @param lastMessage - 子应用上报的最新消息。
 * @param tabsReloadVersionByKey - 标签刷新版本表。
 * @param accessibleRouteKeys - 当前用户已激活的动态路由键集合。
 * @param menuValidationIssues - 动态菜单校验问题列表。
 * @param navigationState - 动态菜单/权限同步状态。
 * @param onMessageChange - 子应用消息变更回调。
 * @param onRetryNavigation - 重试同步动态菜单/权限的回调。
 * @returns 渲染后的路由树 UI。
 */
export function RoutesView({
  manifestRegistry,
  hostData,
  lastMessage,
  tabsReloadVersionByKey,
  accessibleRouteKeys,
  menuValidationIssues,
  navigationState,
  onMessageChange,
  onRetryNavigation,
}: RoutesViewProps) {
  const accessibleRouteKeySet = useMemo(
    () => new Set(accessibleRouteKeys),
    [accessibleRouteKeys],
  );
  const fallbackPath = useMemo(
    () => resolveFirstAccessiblePath(accessibleRouteKeys),
    [accessibleRouteKeys],
  );

  if (navigationState === 'loading') {
    return <RouteFallback />;
  }

  if (navigationState === 'error') {
    return <NavigationLoadErrorPage onRetry={onRetryNavigation} />;
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to={fallbackPath} replace />} />
      {routeRegistry.map((route) => {
        const validationIssue = findMenuValidationIssueByPath(
          menuValidationIssues,
          route.path,
        );

        if (validationIssue) {
          return (
            <Route
              key={route.key}
              path={route.path}
              element={<ConfigErrorPage fallbackPath={fallbackPath} />}
            />
          );
        }

        if (!accessibleRouteKeySet.has(route.key)) {
          return (
            <Route
              key={route.key}
              path={route.path}
              element={<ForbiddenPage fallbackPath={fallbackPath} />}
            />
          );
        }

        if (route.key === dashboardTabKey) {
          return (
            <Route
              key={route.key}
              path={route.path}
              element={
                <Suspense fallback={<RouteFallback />}>
                  <DashboardPage
                    key={`${dashboardTabKey}:${tabsReloadVersionByKey[dashboardTabKey] ?? 0}`}
                    lastMessage={lastMessage}
                  />
                </Suspense>
              }
            />
          );
        }

        const manifest = route.appName
          ? manifestRegistry[route.appName]
          : undefined;
        const reloadKey = route.appName ?? route.key;
        const reloadVersion = tabsReloadVersionByKey[reloadKey] ?? 0;

        return (
          <Route
            key={route.key}
            path={route.path}
            element={
              manifest ? (
                <Suspense fallback={<RouteFallback embedded />}>
                  <MicroAppPage
                    key={`${reloadKey}:${reloadVersion}`}
                    manifest={manifest}
                    hostData={hostData}
                    reloadVersion={reloadVersion}
                    onMessageChange={onMessageChange}
                  />
                </Suspense>
              ) : (
                <ConfigErrorPage fallbackPath={fallbackPath} />
              )
            }
          />
        );
      })}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
