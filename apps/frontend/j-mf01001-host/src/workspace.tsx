/**
 * @file 宿主工作台页面组件。负责布局、标签与子应用启动/消息分发。
 */
import { Suspense, lazy, useEffect, useMemo, useState } from 'react';

import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';

import type {
  AppManifest,
  ShellBridgeSnapshot as BridgeSnapshot,
} from '@j-admin/contracts';
import type { MicroAppMessage } from '@j-admin/micro-core';
import {
  appDefinitions,
  createAppManifests,
  findManifestByPath,
} from '@j-admin/router';
import {
  dashboardTabKey,
  getOrderedTabs,
  useShellStore as useStore,
} from '@j-admin/store';

import { LayoutShell } from '@/components/layout/layout-shell';
import { RoutesView } from '@/components/layout/routes';
import { microAppEntries } from '@/config/entries';
import { loadShellContext } from '@/services/shell-service';

/** 偏好设置抽屉的懒加载组件。 */
const PreferencesDrawer = lazy(async () => {
  const module = await import('@/components/preferences/preferences-drawer');
  return { default: module.PreferencesDrawer };
});

/** 将当前路径映射为菜单/标签的激活 key。 */
function resolveActiveMenuKey(pathname: string) {
  if (pathname === '/dashboard') {
    return 'dashboard';
  }

  return appDefinitions.find((definition) =>
    pathname.startsWith(definition.routeBase),
  )?.name;
}

/**
 * 宿主工作台页面。
 * @returns 渲染后的工作台 UI。
 */
export function Workspace() {
  const manifests = useMemo(() => createAppManifests(microAppEntries), []);
  const manifestRegistry = useMemo<Record<string, AppManifest>>(
    () =>
      manifests.reduce<Record<string, AppManifest>>((registry, manifest) => {
        registry[manifest.name] = manifest;
        return registry;
      }, {}),
    [manifests],
  );

  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation(['menu']);

  const theme = useStore((state) => state.theme);
  const layoutPreset = useStore((state) => state.layoutPreset);
  const language = useStore((state) => state.language);
  const permissions = useStore((state) => state.permissions);
  const userStub = useStore((state) => state.userStub);
  const authTokens = useStore((state) => state.authTokens);
  const tabs = useStore((state) => state.tabs);
  const tabsReloadVersionByKey = useStore(
    (state) => state.tabsReloadVersionByKey,
  );
  const tabsMaximized = useStore((state) => state.tabsMaximized);
  const addTab = useStore((state) => state.addTab);
  const removeTab = useStore((state) => state.removeTab);
  const pinTab = useStore((state) => state.pinTab);
  const unpinTab = useStore((state) => state.unpinTab);
  const reloadTab = useStore((state) => state.reloadTab);
  const closeTabsLeftOf = useStore((state) => state.closeTabsLeftOf);
  const closeTabsRightOf = useStore((state) => state.closeTabsRightOf);
  const closeOtherTabs = useStore((state) => state.closeOtherTabs);
  const closeAllTabs = useStore((state) => state.closeAllTabs);
  const setAuthSession = useStore((state) => state.setAuthSession);
  const setMenuTree = useStore((state) => state.setMenuTree);
  const setTabsMaximized = useStore((state) => state.setTabsMaximized);

  const [lastMessage, setLastMessage] = useState<MicroAppMessage>();
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [hasLoadedPreferences, setHasLoadedPreferences] = useState(false);
  const activeMenuKey = resolveActiveMenuKey(location.pathname);
  const dashboardTabTitle = t('menu:dashboard');
  const orderedTabs = useMemo(() => getOrderedTabs(tabs), [tabs]);

  useEffect(() => {
    if (!authTokens?.accessToken) {
      return;
    }

    let cancelled = false;

    void loadShellContext()
      .then(({ session, menus }) => {
        if (cancelled) {
          return;
        }

        setAuthSession(session);
        setMenuTree(menus);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [authTokens?.accessToken, setAuthSession, setMenuTree]);

  useEffect(() => {
    const currentManifest = findManifestByPath(manifests, location.pathname);

    if (currentManifest) {
      addTab({
        key: currentManifest.name,
        title: currentManifest.title,
        path: location.pathname,
        icon: currentManifest.icon,
        closable: true,
      });
      return;
    }

    if (location.pathname === '/dashboard') {
      addTab({
        key: dashboardTabKey,
        title: dashboardTabTitle,
        path: '/dashboard',
        icon: 'DashboardOutlined',
        closable: false,
      });
    }
  }, [addTab, dashboardTabTitle, location.pathname, manifests]);

  useEffect(() => {
    if (!findManifestByPath(manifests, location.pathname)) {
      return;
    }

    void import('@j-admin/micro-core').then(({ startMicroApp }) => {
      startMicroApp();
    });
  }, [location.pathname, manifests]);

  const hostData = useMemo<BridgeSnapshot>(
    () => ({
      theme,
      language,
      permissions,
      userStub,
    }),
    [language, permissions, theme, userStub],
  );

  function navigateToTab(key: string) {
    const targetTab = orderedTabs.find((tab) => tab.key === key);

    if (targetTab) {
      navigate(targetTab.path);
    }
  }

  function navigateAfterTabRemoval(removedKeys: string[]) {
    if (
      removedKeys.length === 0 ||
      !activeMenuKey ||
      !removedKeys.includes(activeMenuKey)
    ) {
      return;
    }

    const removedKeySet = new Set(removedKeys);
    const activeIndex = orderedTabs.findIndex(
      (tab) => tab.key === activeMenuKey,
    );
    const remainingTabs = orderedTabs.filter(
      (tab) => !removedKeySet.has(tab.key),
    );

    if (remainingTabs.length === 0) {
      navigate('/dashboard');
      return;
    }

    const fallbackIndex = Math.min(
      Math.max(activeIndex, 0),
      remainingTabs.length - 1,
    );
    navigate(remainingTabs[fallbackIndex]?.path ?? '/dashboard');
  }

  return (
    <div className="layout-root">
      <LayoutShell
        key={layoutPreset}
        layoutPreset={layoutPreset}
        permissions={permissions}
        activeKey={activeMenuKey}
        tabs={orderedTabs}
        tabsMaximized={tabsMaximized}
        onNavigate={(path) => {
          navigate(path);
        }}
        onTabChange={navigateToTab}
        onTabRemove={(key) => {
          navigateAfterTabRemoval(removeTab(key));
        }}
        onTabPin={(key) => {
          pinTab(key);
        }}
        onTabUnpin={(key) => {
          unpinTab(key);
        }}
        onTabReload={(key) => {
          reloadTab(key);
        }}
        onTabOpenInNewWindow={(key) => {
          const targetTab = orderedTabs.find((tab) => tab.key === key);

          if (!targetTab) {
            return;
          }

          window.open(
            new URL(targetTab.path, window.location.origin).toString(),
            '_blank',
            'noopener,noreferrer',
          );
        }}
        onCloseTabsLeft={(key) => {
          navigateAfterTabRemoval(closeTabsLeftOf(key));
        }}
        onCloseTabsRight={(key) => {
          navigateAfterTabRemoval(closeTabsRightOf(key));
        }}
        onCloseOtherTabs={(key) => {
          navigateAfterTabRemoval(closeOtherTabs(key));
        }}
        onCloseAllTabs={() => {
          navigateAfterTabRemoval(closeAllTabs());
        }}
        onTabMaximize={(key) => {
          if (activeMenuKey !== key) {
            navigateToTab(key);
          }

          setTabsMaximized(true);
        }}
        onTabMinimize={(key) => {
          if (activeMenuKey !== key) {
            navigateToTab(key);
          }

          setTabsMaximized(false);
        }}
        onToggleTabsMaximized={() => {
          setTabsMaximized(!tabsMaximized);
        }}
        onOpenPreferences={() => {
          setHasLoadedPreferences(true);
          setPreferencesOpen(true);
        }}
      >
        <RoutesView
          manifestRegistry={manifestRegistry}
          hostData={hostData}
          lastMessage={lastMessage}
          tabsReloadVersionByKey={tabsReloadVersionByKey}
          onMessageChange={setLastMessage}
        />
      </LayoutShell>
      {hasLoadedPreferences ? (
        <Suspense fallback={null}>
          <PreferencesDrawer
            open={preferencesOpen}
            onClose={() => {
              setPreferencesOpen(false);
            }}
          />
        </Suspense>
      ) : null}
    </div>
  );
}
