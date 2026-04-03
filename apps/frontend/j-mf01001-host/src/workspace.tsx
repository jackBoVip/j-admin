import {
  Suspense,
  lazy,
  startTransition,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from 'react';

import type { i18n as I18nInstance } from 'i18next';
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
import { useShellStore as useStore } from '@j-admin/store';
import { applyTheme } from '@j-admin/theme/presets';

import { RoutesView } from '@/components/layout/routes';
import { ThemeProvider } from '@/components/theme-provider';
import { microAppEntries } from '@/config/entries';

const Header = lazy(async () => {
  const module = await import('@/components/layout/header');
  return { default: module.Header };
});

const Sidebar = lazy(async () => {
  const module = await import('@/components/layout/sidebar');
  return { default: module.Sidebar };
});

const TabsBar = lazy(async () => {
  const module = await import('@/components/layout/tabs');
  return { default: module.TabsBar };
});

function SidebarFallback() {
  return (
    <aside className="layout-sidebar-fallback">
      <div className="layout-brand-fallback" />
      <div className="layout-nav-fallback">
        <div className="layout-nav-item-fallback layout-nav-item-fallback-active" />
        <div className="layout-nav-item-fallback" />
        <div className="layout-nav-item-fallback" />
        <div className="layout-nav-item-fallback" />
      </div>
    </aside>
  );
}

function HeaderFallback() {
  return (
    <div className="layout-header-fallback">
      <div className="layout-title-fallback" />
      <div className="layout-actions-fallback">
        <div className="layout-control-fallback" />
        <div className="layout-control-fallback" />
        <div className="layout-user-fallback" />
      </div>
    </div>
  );
}

function TabsFallback() {
  return (
    <div className="layout-tabs-fallback">
      <div className="layout-tab-fallback layout-tab-fallback-active" />
      <div className="layout-tab-fallback" />
      <div className="layout-tab-fallback" />
    </div>
  );
}

function resolveActiveMenuKey(pathname: string) {
  if (pathname === '/dashboard') {
    return 'dashboard';
  }

  return appDefinitions.find((definition) =>
    pathname.startsWith(definition.routeBase),
  )?.name;
}

export function Workspace({ i18n }: { i18n: I18nInstance }) {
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
  const language = useStore((state) => state.language);
  const permissions = useStore((state) => state.permissions);
  const userStub = useStore((state) => state.userStub);
  const tabs = useStore((state) => state.tabs);
  const setTheme = useStore((state) => state.setTheme);
  const setLanguage = useStore((state) => state.setLanguage);
  const addTab = useStore((state) => state.addTab);
  const removeTab = useStore((state) => state.removeTab);

  const [lastMessage, setLastMessage] = useState<MicroAppMessage>();
  const activeMenuKey = resolveActiveMenuKey(location.pathname);
  const dashboardTabTitle = t('menu:dashboard');

  useLayoutEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    void i18n.changeLanguage(language);
  }, [i18n, language]);

  useEffect(() => {
    const currentManifest = findManifestByPath(manifests, location.pathname);

    if (currentManifest) {
      addTab({
        key: currentManifest.name,
        title: currentManifest.title,
        path: location.pathname,
        closable: true,
      });
      return;
    }

    if (location.pathname === '/dashboard') {
      addTab({
        key: 'dashboard',
        title: dashboardTabTitle,
        path: '/dashboard',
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

  return (
    <ThemeProvider theme={theme}>
      <div className="layout-root">
        <div className="layout-frame">
          <Suspense fallback={<SidebarFallback />}>
            <Sidebar
              permissions={permissions}
              selectedKey={activeMenuKey}
              onNavigate={(path) => {
                navigate(path);
              }}
            />
          </Suspense>
          <div className="layout-main">
            <Suspense fallback={<HeaderFallback />}>
              <Header
                theme={theme}
                language={language}
                userName={userStub.name}
                onThemeChange={(nextTheme) => {
                  setTheme(nextTheme);
                }}
                onLanguageChange={(nextLanguage) => {
                  startTransition(() => {
                    setLanguage(nextLanguage);
                  });
                }}
              />
            </Suspense>
            <div className="layout-content">
              <Suspense fallback={<TabsFallback />}>
                <TabsBar
                  activeKey={activeMenuKey}
                  tabs={tabs}
                  onChange={(key) => {
                    const target = tabs.find((tab) => tab.key === key);

                    if (target) {
                      navigate(target.path);
                    }
                  }}
                  onRemove={(key) => {
                    removeTab(key);

                    if (activeMenuKey === key) {
                      navigate('/dashboard');
                    }
                  }}
                />
              </Suspense>
              <RoutesView
                manifestRegistry={manifestRegistry}
                hostData={hostData}
                lastMessage={lastMessage}
                onMessageChange={setLastMessage}
              />
            </div>
          </div>
        </div>
      </div>
    </ThemeProvider>
  );
}
