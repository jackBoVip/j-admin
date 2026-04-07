import { useEffect, useRef, useState, type ReactNode } from 'react';

import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  CloseOutlined,
  DashboardOutlined,
  ExportOutlined,
  FullscreenExitOutlined,
  FullscreenOutlined,
  PushpinOutlined,
  ReloadOutlined,
  SettingOutlined,
  ShrinkOutlined,
  ShoppingCartOutlined,
  SwapOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { Button, Dropdown, Tabs, Tooltip, type MenuProps } from 'antd';
import { useTranslation } from 'react-i18next';

import type { TabItem } from '@j-admin/contracts';
import {
  dashboardTabKey,
  getClosableOtherTabKeys,
  getClosableTabKeys,
  getClosableTabKeysLeftOf,
  getClosableTabKeysRightOf,
  isProtectedTab,
} from '@j-admin/store';

interface TabsBarProps {
  activeKey: string | undefined;
  tabs: TabItem[];
  orientation?: 'horizontal' | 'vertical';
  className?: string;
  tabsMaximized?: boolean;
  onChange: (key: string) => void;
  onRemove: (key: string) => void;
  onPin?: (key: string) => void;
  onUnpin?: (key: string) => void;
  onReload?: (key: string) => void;
  onOpenInNewWindow?: (key: string) => void;
  onCloseLeft?: (key: string) => void;
  onCloseRight?: (key: string) => void;
  onCloseOthers?: (key: string) => void;
  onCloseAll?: () => void;
  onMaximize?: (key: string) => void;
  onMinimize?: (key: string) => void;
  onToggleTabsMaximized?: () => void;
}

const tabIconMap: Record<string, ReactNode> = {
  DashboardOutlined: <DashboardOutlined />,
  SettingOutlined: <SettingOutlined />,
  ShoppingCartOutlined: <ShoppingCartOutlined />,
  TeamOutlined: <TeamOutlined />,
};

export function TabsBar({
  activeKey,
  tabs,
  orientation = 'horizontal',
  className,
  tabsMaximized = false,
  onChange,
  onRemove,
  onPin,
  onUnpin,
  onReload,
  onOpenInNewWindow,
  onCloseLeft,
  onCloseRight,
  onCloseOthers,
  onCloseAll,
  onMaximize,
  onMinimize,
  onToggleTabsMaximized,
}: TabsBarProps) {
  const { t } = useTranslation(['common']);
  const refreshSpinTimeoutRef = useRef<number | undefined>(undefined);
  const [refreshSpinning, setRefreshSpinning] = useState(false);
  const mergedClassName = `layout-tabs${
    orientation === 'vertical' ? ' layout-tabs-vertical' : ''
  }${className ? ` ${className}` : ''}`;

  useEffect(
    () => () => {
      if (refreshSpinTimeoutRef.current) {
        window.clearTimeout(refreshSpinTimeoutRef.current);
      }
    },
    [],
  );

  if (orientation === 'vertical') {
    return (
      <div
        className={mergedClassName}
        role="tablist"
        aria-orientation="vertical"
      >
        {tabs.map((tab) => (
          <div
            key={tab.key}
            role="tab"
            tabIndex={0}
            aria-selected={activeKey === tab.key}
            className={`layout-vertical-tab${
              activeKey === tab.key ? ' layout-vertical-tab-active' : ''
            }`}
            onClick={() => {
              onChange(tab.key);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onChange(tab.key);
              }
            }}
          >
            <span className="layout-vertical-tab-title">
              {tab.icon ? (
                <span className="layout-vertical-tab-icon" aria-hidden="true">
                  {tabIconMap[tab.icon]}
                </span>
              ) : null}
              <span className="layout-vertical-tab-label">{tab.title}</span>
            </span>
            {tab.closable !== false && !tab.pinned ? (
              <button
                type="button"
                className="layout-vertical-tab-close"
                aria-label={tab.title}
                onClick={(event) => {
                  event.stopPropagation();
                  onRemove(tab.key);
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    event.stopPropagation();
                    onRemove(tab.key);
                  }
                }}
              >
                <CloseOutlined />
              </button>
            ) : null}
          </div>
        ))}
      </div>
    );
  }

  function getTabMenu(tab: TabItem): MenuProps {
    const closeDisabled = isProtectedTab(tab);
    const closeLeftDisabled =
      getClosableTabKeysLeftOf(tabs, tab.key).length === 0;
    const closeRightDisabled =
      getClosableTabKeysRightOf(tabs, tab.key).length === 0;
    const closeOthersDisabled =
      getClosableOtherTabKeys(tabs, tab.key).length === 0;
    const closeAllDisabled = getClosableTabKeys(tabs).length === 0;
    const pinDisabled = tab.key === dashboardTabKey || tab.closable === false;
    const menuHandlers: Record<string, () => void> = {
      close: () => {
        onRemove(tab.key);
      },
      pin: () => {
        onPin?.(tab.key);
      },
      unpin: () => {
        onUnpin?.(tab.key);
      },
      maximize: () => {
        onMaximize?.(tab.key);
      },
      minimize: () => {
        onMinimize?.(tab.key);
      },
      reload: () => {
        onReload?.(tab.key);
      },
      newWindow: () => {
        onOpenInNewWindow?.(tab.key);
      },
      closeLeft: () => {
        onCloseLeft?.(tab.key);
      },
      closeRight: () => {
        onCloseRight?.(tab.key);
      },
      closeOthers: () => {
        onCloseOthers?.(tab.key);
      },
      closeAll: () => {
        onCloseAll?.();
      },
    };

    return {
      items: [
        {
          key: 'close',
          label: t('common:tabClose'),
          icon: <CloseOutlined />,
          disabled: closeDisabled,
        },
        {
          key: tab.pinned ? 'unpin' : 'pin',
          label: tab.pinned ? t('common:tabUnpin') : t('common:tabPin'),
          icon: <PushpinOutlined />,
          disabled: pinDisabled,
        },
        {
          key: tabsMaximized ? 'minimize' : 'maximize',
          label: tabsMaximized
            ? t('common:tabMinimize')
            : t('common:tabMaximize'),
          icon: tabsMaximized ? (
            <FullscreenExitOutlined />
          ) : (
            <FullscreenOutlined />
          ),
        },
        {
          key: 'reload',
          label: t('common:tabReload'),
          icon: <ReloadOutlined />,
        },
        {
          key: 'newWindow',
          label: t('common:tabOpenInNewWindow'),
          icon: <ExportOutlined />,
        },
        { type: 'divider' },
        {
          key: 'closeLeft',
          label: t('common:tabCloseLeft'),
          icon: <ArrowLeftOutlined />,
          disabled: closeLeftDisabled,
        },
        {
          key: 'closeRight',
          label: t('common:tabCloseRight'),
          icon: <ArrowRightOutlined />,
          disabled: closeRightDisabled,
        },
        { type: 'divider' },
        {
          key: 'closeOthers',
          label: t('common:tabCloseOthers'),
          icon: <ShrinkOutlined />,
          disabled: closeOthersDisabled,
        },
        {
          key: 'closeAll',
          label: t('common:tabCloseAll'),
          icon: <SwapOutlined />,
          disabled: closeAllDisabled,
        },
      ],
      onClick: ({ key }) => {
        menuHandlers[String(key)]?.();
      },
    };
  }

  function handleRefreshActiveTab() {
    if (!activeKey || !onReload) {
      return;
    }

    onReload(activeKey);

    if (refreshSpinTimeoutRef.current) {
      window.clearTimeout(refreshSpinTimeoutRef.current);
    }

    setRefreshSpinning(false);

    window.requestAnimationFrame(() => {
      setRefreshSpinning(true);
      refreshSpinTimeoutRef.current = window.setTimeout(() => {
        setRefreshSpinning(false);
      }, 620);
    });
  }

  return (
    <Tabs
      className={mergedClassName}
      activeKey={activeKey}
      items={tabs.map((tab) => ({
        key: tab.key,
        label: tab.title,
        icon: tab.icon ? tabIconMap[tab.icon] : undefined,
        closable: tab.closable !== false && !tab.pinned,
      }))}
      onChange={onChange}
      onEdit={(targetKey, action) => {
        if (action === 'remove' && typeof targetKey === 'string') {
          onRemove(targetKey);
        }
      }}
      renderTabBar={(tabBarProps, DefaultTabBar) => (
        <DefaultTabBar {...tabBarProps}>
          {(node) => {
            const tabKey = String(node.key ?? '');
            const tab = tabs.find((currentTab) => currentTab.key === tabKey);

            if (!tab) {
              return node;
            }

            return (
              <Dropdown trigger={['contextMenu']} menu={getTabMenu(tab)}>
                <span className="layout-tab-context-trigger">{node}</span>
              </Dropdown>
            );
          }}
        </DefaultTabBar>
      )}
      tabBarExtraContent={{
        right: (
          <div className="layout-tabs-actions">
            <Tooltip title={t('common:tabReload')}>
              <Button
                type="text"
                shape="circle"
                className={`layout-tabs-refresh-button${
                  refreshSpinning ? ' layout-tabs-refresh-button-spinning' : ''
                }`}
                aria-label={t('common:tabReload')}
                disabled={!activeKey}
                icon={<ReloadOutlined className="layout-tabs-refresh-icon" />}
                onClick={handleRefreshActiveTab}
              />
            </Tooltip>
            <Tooltip
              title={
                tabsMaximized
                  ? t('common:tabMinimize')
                  : t('common:tabMaximize')
              }
            >
              <Button
                type="text"
                shape="circle"
                className="layout-tabs-maximize-button"
                aria-label={
                  tabsMaximized
                    ? t('common:tabMinimize')
                    : t('common:tabMaximize')
                }
                disabled={!activeKey}
                icon={
                  tabsMaximized ? (
                    <FullscreenExitOutlined />
                  ) : (
                    <FullscreenOutlined />
                  )
                }
                onClick={onToggleTabsMaximized}
              />
            </Tooltip>
          </div>
        ),
      }}
      type="editable-card"
      hideAdd
    />
  );
}
