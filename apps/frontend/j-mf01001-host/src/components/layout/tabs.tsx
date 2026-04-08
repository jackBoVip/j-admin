/**
 * @file 标签栏组件。支持在多个子应用间切换标签，并提供上下文操作菜单。
 */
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

/** 标签栏属性。 */
interface TabsBarProps {
  /** 当前激活标签 key。 */
  activeKey: string | undefined;
  /** 当前打开的标签列表。 */
  tabs: TabItem[];
  /** 标签栏方向。 */
  orientation?: 'horizontal' | 'vertical';
  /** 自定义 className。 */
  className?: string;
  /** 顶部/上下文标签是否最大化展示。 */
  tabsMaximized?: boolean;
  /** 标签变更回调。 */
  onChange: (key: string) => void;
  /** 关闭标签回调。 */
  onRemove: (key: string) => void;
  /** 固定标签回调（可选）。 */
  onPin?: (key: string) => void;
  /** 取消固定标签回调（可选）。 */
  onUnpin?: (key: string) => void;
  /** 重新加载标签回调（可选）。 */
  onReload?: (key: string) => void;
  /** 在新窗口打开标签回调（可选）。 */
  onOpenInNewWindow?: (key: string) => void;
  /** 关闭当前标签左侧标签回调（可选）。 */
  onCloseLeft?: (key: string) => void;
  /** 关闭当前标签右侧标签回调（可选）。 */
  onCloseRight?: (key: string) => void;
  /** 关闭除当前标签外的其他标签回调（可选）。 */
  onCloseOthers?: (key: string) => void;
  /** 关闭全部标签回调（可选）。 */
  onCloseAll?: () => void;
  /** 最大化当前标签回调（可选）。 */
  onMaximize?: (key: string) => void;
  /** 最小化当前标签回调（可选）。 */
  onMinimize?: (key: string) => void;
  /** 切换“标签最大化/还原”状态回调（可选）。 */
  onToggleTabsMaximized?: () => void;
}

/** 标签 icon 映射：tab.icon 名称到具体图标。 */
const tabIconMap: Record<string, ReactNode> = {
  DashboardOutlined: <DashboardOutlined />,
  SettingOutlined: <SettingOutlined />,
  ShoppingCartOutlined: <ShoppingCartOutlined />,
  TeamOutlined: <TeamOutlined />,
};

/**
 * 标签栏组件。
 * @param activeKey - 当前激活标签 key。
 * @param tabs - 当前打开的标签列表。
 * @param orientation - 布局方向（横向/纵向）。
 * @param className - 额外的 className。
 * @param tabsMaximized - 标签是否最大化。
 * @param onChange - 切换标签回调。
 * @param onRemove - 关闭标签回调。
 * @param onPin - 固定标签回调（可选）。
 * @param onUnpin - 取消固定标签回调（可选）。
 * @param onReload - 重新加载标签回调（可选）。
 * @param onOpenInNewWindow - 在新窗口打开标签回调（可选）。
 * @param onCloseLeft - 关闭左侧标签回调（可选）。
 * @param onCloseRight - 关闭右侧标签回调（可选）。
 * @param onCloseOthers - 关闭其他标签回调（可选）。
 * @param onCloseAll - 关闭全部标签回调（可选）。
 * @param onMaximize - 最大化标签回调（可选）。
 * @param onMinimize - 最小化标签回调（可选）。
 * @param onToggleTabsMaximized - 切换最大化状态回调（可选）。
 * @returns 渲染后的标签栏 UI。
 */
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
