/**
 * @file 基座 Shell 全局状态（Zustand）：主题、语言、偏好、权限、用户占位、多标签页。
 * @packageDocumentation
 */

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  defaultHostPreferences,
  defaultUserStub,
  type AuthTokens,
  type HostPreferences,
  type LayoutPreset,
  type LoginResult,
  type LocaleKey,
  type MenuNode,
  type MotionPreference,
  type PermissionKey,
  type RouteKey,
  type TabItem,
  type ThemeName,
} from '@j-admin/contracts';

export const dashboardTabKey = 'dashboard';

/** 当前 tab 是否受保护：首页和已固定 tab 都不会被关闭。 */
export function isProtectedTab(tab: TabItem) {
  return tab.closable === false || tab.pinned === true;
}

/** 将 tabs 规范化为“首页 -> 固定 -> 普通”的展示顺序。 */
export function getOrderedTabs(tabs: TabItem[]) {
  const dashboardTabs = tabs.filter((tab) => tab.key === dashboardTabKey);
  const pinnedTabs = tabs.filter(
    (tab) => tab.key !== dashboardTabKey && tab.pinned === true,
  );
  const normalTabs = tabs.filter(
    (tab) => tab.key !== dashboardTabKey && tab.pinned !== true,
  );

  return [...dashboardTabs, ...pinnedTabs, ...normalTabs];
}

/** 取目标 tab 左侧所有可关闭的 tab key。 */
export function getClosableTabKeysLeftOf(tabs: TabItem[], key: string) {
  const orderedTabs = getOrderedTabs(tabs);
  const targetIndex = orderedTabs.findIndex((tab) => tab.key === key);

  if (targetIndex < 0) {
    return [];
  }

  return orderedTabs
    .slice(0, targetIndex)
    .filter((tab) => !isProtectedTab(tab))
    .map((tab) => tab.key);
}

/** 取目标 tab 右侧所有可关闭的 tab key。 */
export function getClosableTabKeysRightOf(tabs: TabItem[], key: string) {
  const orderedTabs = getOrderedTabs(tabs);
  const targetIndex = orderedTabs.findIndex((tab) => tab.key === key);

  if (targetIndex < 0) {
    return [];
  }

  return orderedTabs
    .slice(targetIndex + 1)
    .filter((tab) => !isProtectedTab(tab))
    .map((tab) => tab.key);
}

/** 取除目标 tab 外其余所有可关闭的 tab key。 */
export function getClosableOtherTabKeys(tabs: TabItem[], key: string) {
  return getOrderedTabs(tabs)
    .filter((tab) => tab.key !== key && !isProtectedTab(tab))
    .map((tab) => tab.key);
}

/** 取当前所有可关闭的 tab key。 */
export function getClosableTabKeys(tabs: TabItem[]) {
  return getOrderedTabs(tabs)
    .filter((tab) => !isProtectedTab(tab))
    .map((tab) => tab.key);
}

/** Shell  store 的状态与 action 形状。 */
interface ShellState extends HostPreferences {
  authSession?: LoginResult['session'];
  authTokens?: AuthTokens;
  menuTree: MenuNode[];
  menuTreeResolved: boolean;
  permissions: PermissionKey[];
  accessibleRouteKeys: RouteKey[];
  userStub: typeof defaultUserStub;
  rememberMe: boolean;
  rememberedAccount: string;
  tabs: TabItem[];
  tabsReloadVersionByKey: Record<string, number>;
  tabsMaximized: boolean;
  setTheme: (theme: ThemeName) => void;
  setLayoutPreset: (layoutPreset: LayoutPreset) => void;
  setLanguage: (language: LocaleKey) => void;
  setMotion: (motion: MotionPreference) => void;
  setNotificationsBadge: (enabled: boolean) => void;
  setRememberMe: (enabled: boolean) => void;
  setRememberedAccount: (account: string) => void;
  setAuthSession: (session?: LoginResult['session']) => void;
  setAuthTokens: (tokens?: AuthTokens) => void;
  setMenuTree: (
    menuTree: MenuNode[],
    options?: {
      accessibleRouteKeys?: RouteKey[];
      resolved?: boolean;
    },
  ) => void;
  setTabsMaximized: (maximized: boolean) => void;
  login: (result: LoginResult) => void;
  logout: () => void;
  resetPreferences: () => void;
  addTab: (tab: TabItem) => void;
  removeTab: (key: string) => string[];
  removeTabsByKeys: (keys: string[]) => string[];
  pinTab: (key: string) => void;
  unpinTab: (key: string) => void;
  reloadTab: (key: string) => void;
  closeTabsLeftOf: (key: string) => string[];
  closeTabsRightOf: (key: string) => string[];
  closeOtherTabs: (key: string) => string[];
  closeAllTabs: () => string[];
}

/** 默认标签页集合（不可关闭的首页标签）。 */
const defaultTabs: TabItem[] = [
  {
    key: dashboardTabKey,
    title: 'Dashboard',
    path: '/dashboard',
    icon: 'DashboardOutlined',
    closable: false,
  },
];

function removeTabsByKeys(
  tabs: TabItem[],
  tabsReloadVersionByKey: Record<string, number>,
  keys: string[],
) {
  if (keys.length === 0) {
    return {
      tabs,
      tabsReloadVersionByKey,
      removedKeys: [] as string[],
    };
  }

  const removableKeys = new Set(keys);
  const removedKeys = tabs
    .filter((tab) => removableKeys.has(tab.key) && !isProtectedTab(tab))
    .map((tab) => tab.key);

  if (removedKeys.length === 0) {
    return {
      tabs,
      tabsReloadVersionByKey,
      removedKeys,
    };
  }

  const removedKeySet = new Set(removedKeys);

  return {
    tabs: tabs.filter((tab) => !removedKeySet.has(tab.key)),
    tabsReloadVersionByKey: Object.fromEntries(
      Object.entries(tabsReloadVersionByKey).filter(
        ([tabKey]) => !removedKeySet.has(tabKey),
      ),
    ),
    removedKeys,
  };
}

/**
 * 基座 Shell 的全局 store：主题/语言切换、标签增删、权限与用户占位数据。
 * - `addTab`：同 key 则合并更新，否则追加。
 * - `removeTab`：不可关闭的标签（`closable === false`）不会被移除。
 */
export const useShellStore = create<ShellState>()(
  persist(
    (set) => ({
      ...defaultHostPreferences,
      authSession: undefined,
      authTokens: undefined,
      menuTree: [],
      menuTreeResolved: false,
      permissions: [],
      accessibleRouteKeys: [],
      userStub: defaultUserStub,
      rememberMe: true,
      rememberedAccount: 'demo-admin',
      tabs: defaultTabs,
      tabsReloadVersionByKey: {},
      tabsMaximized: false,
      setTheme: (theme) => set({ theme }),
      setLayoutPreset: (layoutPreset) => set({ layoutPreset }),
      setLanguage: (language) => set({ language }),
      setMotion: (motion) => set({ motion }),
      setNotificationsBadge: (notificationsBadge) =>
        set({ notificationsBadge }),
      setRememberMe: (rememberMe) => set({ rememberMe }),
      setRememberedAccount: (rememberedAccount) => set({ rememberedAccount }),
      setAuthSession: (authSession) =>
        set({
          authSession,
          permissions: authSession?.permissions ?? [],
          userStub: authSession?.user ?? defaultUserStub,
        }),
      setAuthTokens: (authTokens) => set({ authTokens }),
      setMenuTree: (menuTree, options) =>
        set({
          menuTree,
          menuTreeResolved: options?.resolved ?? true,
          accessibleRouteKeys: options?.accessibleRouteKeys ?? [],
        }),
      setTabsMaximized: (tabsMaximized) => set({ tabsMaximized }),
      login: ({ session, tokens }) =>
        set({
          authSession: session,
          authTokens: tokens,
          menuTree: [],
          menuTreeResolved: false,
          permissions: session.permissions,
          accessibleRouteKeys: [],
          userStub: session.user,
          tabs: defaultTabs,
          tabsReloadVersionByKey: {},
          tabsMaximized: false,
        }),
      logout: () =>
        set({
          authSession: undefined,
          authTokens: undefined,
          menuTree: [],
          menuTreeResolved: false,
          permissions: [],
          accessibleRouteKeys: [],
          userStub: defaultUserStub,
          tabs: defaultTabs,
          tabsReloadVersionByKey: {},
          tabsMaximized: false,
        }),
      resetPreferences: () =>
        set({
          ...defaultHostPreferences,
          tabs: defaultTabs,
          tabsReloadVersionByKey: {},
          tabsMaximized: false,
        }),
      addTab: (tab) =>
        set((state) => {
          const existingTab = state.tabs.find(
            (currentTab) => currentTab.key === tab.key,
          );

          if (!existingTab) {
            return { tabs: getOrderedTabs([...state.tabs, tab]) };
          }

          if (
            existingTab.path === tab.path &&
            existingTab.title === tab.title &&
            existingTab.icon === tab.icon &&
            existingTab.closable === tab.closable &&
            existingTab.pinned === (tab.pinned ?? existingTab.pinned)
          ) {
            return { tabs: state.tabs };
          }

          return {
            tabs: getOrderedTabs(
              state.tabs.map((currentTab) =>
                currentTab.key === tab.key
                  ? {
                      ...currentTab,
                      ...tab,
                      pinned: tab.pinned ?? currentTab.pinned,
                    }
                  : currentTab,
              ),
            ),
          };
        }),
      removeTab: (key) => {
        let removedKeys: string[] = [];

        set((state) => {
          const nextState = removeTabsByKeys(
            state.tabs,
            state.tabsReloadVersionByKey,
            [key],
          );
          removedKeys = nextState.removedKeys;

          return {
            tabs: nextState.tabs,
            tabsReloadVersionByKey: nextState.tabsReloadVersionByKey,
          };
        });

        return removedKeys;
      },
      removeTabsByKeys: (keys) => {
        let removedKeys: string[] = [];

        set((state) => {
          const nextState = removeTabsByKeys(
            state.tabs,
            state.tabsReloadVersionByKey,
            keys,
          );
          removedKeys = nextState.removedKeys;

          return {
            tabs: nextState.tabs,
            tabsReloadVersionByKey: nextState.tabsReloadVersionByKey,
          };
        });

        return removedKeys;
      },
      pinTab: (key) =>
        set((state) => ({
          tabs: getOrderedTabs(
            state.tabs.map((tab) =>
              tab.key === key && tab.key !== dashboardTabKey
                ? { ...tab, pinned: true }
                : tab,
            ),
          ),
        })),
      unpinTab: (key) =>
        set((state) => ({
          tabs: getOrderedTabs(
            state.tabs.map((tab) =>
              tab.key === key && tab.key !== dashboardTabKey
                ? { ...tab, pinned: false }
                : tab,
            ),
          ),
        })),
      reloadTab: (key) =>
        set((state) => ({
          tabsReloadVersionByKey: {
            ...state.tabsReloadVersionByKey,
            [key]: (state.tabsReloadVersionByKey[key] ?? 0) + 1,
          },
        })),
      closeTabsLeftOf: (key) => {
        let removedKeys: string[] = [];

        set((state) => {
          const nextState = removeTabsByKeys(
            state.tabs,
            state.tabsReloadVersionByKey,
            getClosableTabKeysLeftOf(state.tabs, key),
          );
          removedKeys = nextState.removedKeys;

          return {
            tabs: nextState.tabs,
            tabsReloadVersionByKey: nextState.tabsReloadVersionByKey,
          };
        });

        return removedKeys;
      },
      closeTabsRightOf: (key) => {
        let removedKeys: string[] = [];

        set((state) => {
          const nextState = removeTabsByKeys(
            state.tabs,
            state.tabsReloadVersionByKey,
            getClosableTabKeysRightOf(state.tabs, key),
          );
          removedKeys = nextState.removedKeys;

          return {
            tabs: nextState.tabs,
            tabsReloadVersionByKey: nextState.tabsReloadVersionByKey,
          };
        });

        return removedKeys;
      },
      closeOtherTabs: (key) => {
        let removedKeys: string[] = [];

        set((state) => {
          const nextState = removeTabsByKeys(
            state.tabs,
            state.tabsReloadVersionByKey,
            getClosableOtherTabKeys(state.tabs, key),
          );
          removedKeys = nextState.removedKeys;

          return {
            tabs: nextState.tabs,
            tabsReloadVersionByKey: nextState.tabsReloadVersionByKey,
          };
        });

        return removedKeys;
      },
      closeAllTabs: () => {
        let removedKeys: string[] = [];

        set((state) => {
          const nextState = removeTabsByKeys(
            state.tabs,
            state.tabsReloadVersionByKey,
            getClosableTabKeys(state.tabs),
          );
          removedKeys = nextState.removedKeys;

          return {
            tabs: nextState.tabs,
            tabsReloadVersionByKey: nextState.tabsReloadVersionByKey,
          };
        });

        return removedKeys;
      },
    }),
    {
      name: 'j-admin-host-preferences',
      version: 5,
      storage: createJSONStorage(() => localStorage),
      migrate: (persistedState, version) => {
        const state = persistedState as Partial<ShellState>;
        const hasAuthTokens = Boolean(state.authTokens?.accessToken);
        const nextAuthSession =
          version >= 4 && hasAuthTokens ? state.authSession : undefined;

        return {
          authSession: nextAuthSession,
          authTokens: hasAuthTokens ? state.authTokens : undefined,
          menuTree: [],
          menuTreeResolved: false,
          theme: state.theme ?? defaultHostPreferences.theme,
          layoutPreset:
            state.layoutPreset ?? defaultHostPreferences.layoutPreset,
          language: state.language ?? defaultHostPreferences.language,
          motion: state.motion ?? defaultHostPreferences.motion,
          notificationsBadge:
            state.notificationsBadge ??
            defaultHostPreferences.notificationsBadge,
          permissions: nextAuthSession?.permissions ?? [],
          accessibleRouteKeys: [],
          userStub: nextAuthSession?.user ?? defaultUserStub,
          rememberMe: state.rememberMe ?? true,
          rememberedAccount: state.rememberedAccount ?? 'demo-admin',
          tabs: defaultTabs,
          tabsReloadVersionByKey: {},
          tabsMaximized: false,
        };
      },
      partialize: (state) => ({
        authSession: state.authSession,
        authTokens: state.authTokens,
        theme: state.theme,
        layoutPreset: state.layoutPreset,
        language: state.language,
        motion: state.motion,
        notificationsBadge: state.notificationsBadge,
        rememberMe: state.rememberMe,
        rememberedAccount: state.rememberedAccount,
      }),
    },
  ),
);
