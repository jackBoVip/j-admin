/**
 * @file 布局壳组件。根据布局预设渲染侧边栏、页头与标签区域。
 */
import { useState, useSyncExternalStore, type PropsWithChildren } from 'react';

import {
  MenuFoldOutlined,
  MenuOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';
import { Button, Drawer, Typography } from 'antd';
import { useTranslation } from 'react-i18next';

import type { LayoutPreset, PermissionKey, TabItem } from '@j-admin/contracts';

import { Header } from './header';
import { NavigationMenu } from './menu';
import { layoutPresetRegistry } from './layout-presets';
import { Sidebar } from './sidebar';
import { TabsBar } from './tabs';

/** 响应式导航使用的媒体查询条件。 */
const responsiveBreakpointQuery = '(max-width: 991px)';

function getCompactViewportSnapshot() {
  if (typeof window === 'undefined') {
    return false;
  }

  return window.matchMedia(responsiveBreakpointQuery).matches;
}

function subscribeToCompactViewport(listener: () => void) {
  if (typeof window === 'undefined') {
    return () => undefined;
  }

  const mediaQueryList = window.matchMedia(responsiveBreakpointQuery);
  mediaQueryList.addEventListener('change', listener);

  return () => {
    mediaQueryList.removeEventListener('change', listener);
  };
}

/** 布局壳属性。 */
interface LayoutShellProps extends PropsWithChildren {
  layoutPreset: LayoutPreset;
  permissions: PermissionKey[];
  activeMenuKey: string | undefined;
  activeTabKey: string | undefined;
  tabs: TabItem[];
  tabsMaximized: boolean;
  onNavigate: (path: string) => void;
  onTabChange: (key: string) => void;
  onTabRemove: (key: string) => void;
  onTabPin: (key: string) => void;
  onTabUnpin: (key: string) => void;
  onTabReload: (key: string) => void;
  onTabOpenInNewWindow: (key: string) => void;
  onCloseTabsLeft: (key: string) => void;
  onCloseTabsRight: (key: string) => void;
  onCloseOtherTabs: (key: string) => void;
  onCloseAllTabs: () => void;
  onTabMaximize: (key: string) => void;
  onTabMinimize: (key: string) => void;
  onToggleTabsMaximized: () => void;
  onOpenPreferences: () => void;
}

/**
 * 布局壳组件。
 * @param layoutPreset - 当前布局预设 key。
 * @param permissions - 权限码集合，用于控制可见菜单/导航项。
 * @param activeMenuKey - 当前激活的菜单 key。
 * @param activeTabKey - 当前激活的标签 key。
 * @param tabs - 当前打开的标签列表。
 * @param tabsMaximized - 标签是否处于最大化状态。
 * @param onNavigate - 导航到指定路径的回调。
 * @param onTabChange - 切换标签的回调。
 * @param onOpenPreferences - 打开偏好设置的回调。
 * @param children - 布局中展示的页面主体内容。
 * @returns 渲染后的布局壳 UI。
 */
export function LayoutShell({
  layoutPreset,
  permissions,
  activeMenuKey,
  activeTabKey,
  tabs,
  tabsMaximized,
  onNavigate,
  onTabChange,
  onTabRemove,
  onTabPin,
  onTabUnpin,
  onTabReload,
  onTabOpenInNewWindow,
  onCloseTabsLeft,
  onCloseTabsRight,
  onCloseOtherTabs,
  onCloseAllTabs,
  onTabMaximize,
  onTabMinimize,
  onToggleTabsMaximized,
  onOpenPreferences,
  children,
}: LayoutShellProps) {
  const { t } = useTranslation(['common']);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [responsiveDrawerOpen, setResponsiveDrawerOpen] = useState(false);
  const isCompactViewport = useSyncExternalStore(
    subscribeToCompactViewport,
    getCompactViewportSnapshot,
    () => false,
  );

  const config = layoutPresetRegistry[layoutPreset];
  const showPrimaryTabs = config.tabsPlacement !== 'context-sider';
  const isTabsMaximized = tabsMaximized && showPrimaryTabs;
  const responsiveNavigation =
    config.responsive && isCompactViewport && !isTabsMaximized;
  const showHeader = config.headerMode === 'top' && !isTabsMaximized;
  const showTopMenu = config.menuPlacement === 'header' && !isTabsMaximized;
  const showSidebar =
    config.menuPlacement === 'sider' &&
    !responsiveNavigation &&
    !isTabsMaximized;
  const showContextTabs =
    config.tabsPlacement === 'context-sider' && !isTabsMaximized;

  const headerLeading = config.customTrigger ? (
    <Button
      type="text"
      shape="circle"
      className="layout-nav-trigger"
      icon={sidebarCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
      aria-label={
        sidebarCollapsed
          ? t('common:expandNavigation')
          : t('common:collapseNavigation')
      }
      onClick={() => {
        setSidebarCollapsed((currentValue) => !currentValue);
      }}
    />
  ) : responsiveNavigation ? (
    <Button
      type="text"
      shape="circle"
      className="layout-nav-trigger"
      icon={<MenuOutlined />}
      aria-label={t('common:navigation')}
      onClick={() => {
        setResponsiveDrawerOpen(true);
      }}
    />
  ) : undefined;

  return (
    <div
      className="layout-shell"
      data-layout-preset={layoutPreset}
      data-sidebar-collapsed={config.customTrigger && sidebarCollapsed}
      data-sticky-header={config.stickyHeader}
      data-sticky-sider={config.stickySider}
      data-responsive-navigation={responsiveNavigation}
      data-tabs-maximized={isTabsMaximized}
    >
      <aside className="layout-sidebar-shell" hidden={!showSidebar}>
        {showSidebar ? (
          <Sidebar
            permissions={permissions}
            selectedKey={activeMenuKey}
            onNavigate={onNavigate}
            onOpenPreferences={onOpenPreferences}
            collapsed={config.customTrigger && sidebarCollapsed}
            showUtilities={config.siderUtilities}
          />
        ) : null}
      </aside>
      <div className="layout-main">
        {showHeader ? (
          <Header
            onOpenPreferences={onOpenPreferences}
            leading={headerLeading}
            currentKey={activeMenuKey}
          />
        ) : null}
        <div className="layout-top-menu-shell" hidden={!showTopMenu}>
          {showTopMenu ? (
            <NavigationMenu
              permissions={permissions}
              selectedKey={activeMenuKey}
              onNavigate={onNavigate}
              mode="horizontal"
              className="layout-menu layout-menu-top"
            />
          ) : null}
        </div>
        <div
          className="layout-tabs-shell layout-tabs-shell-primary"
          hidden={!showPrimaryTabs}
        >
          {showPrimaryTabs ? (
            <TabsBar
              activeKey={activeTabKey}
              tabs={tabs}
              tabsMaximized={isTabsMaximized}
              onChange={onTabChange}
              onRemove={onTabRemove}
              onPin={onTabPin}
              onUnpin={onTabUnpin}
              onReload={onTabReload}
              onOpenInNewWindow={onTabOpenInNewWindow}
              onCloseLeft={onCloseTabsLeft}
              onCloseRight={onCloseTabsRight}
              onCloseOthers={onCloseOtherTabs}
              onCloseAll={onCloseAllTabs}
              onMaximize={onTabMaximize}
              onMinimize={onTabMinimize}
              onToggleTabsMaximized={onToggleTabsMaximized}
            />
          ) : null}
        </div>
        <div className="layout-body">
          <aside className="layout-context-shell" hidden={!showContextTabs}>
            {showContextTabs ? (
              <TabsBar
                activeKey={activeTabKey}
                tabs={tabs}
                orientation="vertical"
                onChange={onTabChange}
                onRemove={onTabRemove}
              />
            ) : null}
          </aside>
          <div className="layout-content-shell">
            <div className="layout-content">{children}</div>
            {config.footer && !isTabsMaximized ? (
              <footer className="layout-footer">
                <Typography.Text type="secondary">
                  {`© ${new Date().getFullYear()} ${t('common:title')}`}
                </Typography.Text>
              </footer>
            ) : null}
          </div>
        </div>
      </div>
      {responsiveNavigation ? (
        <Drawer
          open={responsiveNavigation && responsiveDrawerOpen}
          placement="left"
          width={320}
          destroyOnHidden
          title={t('common:navigation')}
          onClose={() => {
            setResponsiveDrawerOpen(false);
          }}
          className="layout-responsive-drawer"
          styles={{ body: { padding: 0 } }}
        >
          <Sidebar
            permissions={permissions}
            selectedKey={activeMenuKey}
            onNavigate={(path) => {
              setResponsiveDrawerOpen(false);
              onNavigate(path);
            }}
            onOpenPreferences={() => {
              setResponsiveDrawerOpen(false);
              onOpenPreferences();
            }}
          />
        </Drawer>
      ) : null}
    </div>
  );
}
