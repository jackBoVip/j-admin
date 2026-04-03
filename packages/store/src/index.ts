/**
 * @file 基座 Shell 全局状态（Zustand）：主题、语言、权限、用户占位、多标签页。
 * @packageDocumentation
 */

import { create } from 'zustand';

import {
  defaultUserStub,
  type LocaleKey,
  type PermissionKey,
  type TabItem,
  type ThemeName,
} from '@j-admin/contracts';

/** Shell  store 的状态与 action 形状。 */
interface ShellState {
  theme: ThemeName;
  language: LocaleKey;
  permissions: PermissionKey[];
  userStub: typeof defaultUserStub;
  tabs: TabItem[];
  setTheme: (theme: ThemeName) => void;
  setLanguage: (language: LocaleKey) => void;
  addTab: (tab: TabItem) => void;
  removeTab: (key: string) => void;
}

const defaultTabs: TabItem[] = [
  {
    key: 'dashboard',
    title: 'Dashboard',
    path: '/dashboard',
    closable: false,
  },
];

/**
 * 基座 Shell 的全局 store：主题/语言切换、标签增删、权限与用户占位数据。
 * - `addTab`：同 key 则合并更新，否则追加。
 * - `removeTab`：不可关闭的标签（`closable === false`）不会被移除。
 */
export const useShellStore = create<ShellState>((set) => ({
  theme: 'default',
  language: 'zh-CN',
  permissions: [
    'app:j-mf03110-user-center:view',
    'app:j-mf04110-order-center:view',
    'app:j-mf01110-system-admin:view',
  ],
  userStub: defaultUserStub,
  tabs: defaultTabs,
  setTheme: (theme) => set({ theme }),
  setLanguage: (language) => set({ language }),
  addTab: (tab) =>
    set((state) => {
      const existingTab = state.tabs.find((currentTab) => currentTab.key === tab.key);

      if (!existingTab) {
        return { tabs: [...state.tabs, tab] };
      }

      if (
        existingTab.path === tab.path &&
        existingTab.title === tab.title &&
        existingTab.closable === tab.closable
      ) {
        return { tabs: state.tabs };
      }

      return {
        tabs: state.tabs.map((currentTab) => (currentTab.key === tab.key ? { ...currentTab, ...tab } : currentTab)),
      };
    }),
  removeTab: (key) =>
    set((state) => ({
      tabs: state.tabs.filter((tab) => tab.key !== key || tab.closable === false),
    })),
}));
