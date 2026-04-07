import type { ReactNode } from 'react';

import {
  DashboardOutlined,
  HomeOutlined,
  SettingOutlined,
  ShoppingCartOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { Breadcrumb } from 'antd';
import { useTranslation } from 'react-i18next';

import { localMenuTree } from '@j-admin/router';
import { useShellStore as useStore } from '@j-admin/store';

import { HeaderTools } from './header-tools';
import { UserChip } from './user-chip';

interface HeaderProps {
  onOpenPreferences: () => void;
  leading?: ReactNode;
  currentKey?: string;
}

const headerIconMap: Record<string, ReactNode> = {
  DashboardOutlined: <DashboardOutlined />,
  SettingOutlined: <SettingOutlined />,
  ShoppingCartOutlined: <ShoppingCartOutlined />,
  TeamOutlined: <TeamOutlined />,
};

function findMenuByKey(
  menuTree: typeof localMenuTree,
  key: string,
): (typeof localMenuTree)[number] | undefined {
  for (const menu of menuTree) {
    if (menu.key === key) {
      return menu;
    }

    if (menu.children && menu.children.length > 0) {
      const target = findMenuByKey(menu.children, key);
      if (target) {
        return target;
      }
    }
  }

  return undefined;
}

export function Header({
  onOpenPreferences,
  leading,
  currentKey,
}: HeaderProps) {
  const { t } = useTranslation(['common', 'menu']);
  const serviceMenuTree = useStore((state) => state.menuTree);
  const activeMenuTree =
    serviceMenuTree.length > 0 ? serviceMenuTree : localMenuTree;
  const currentMenu = currentKey
    ? findMenuByKey(activeMenuTree, currentKey)
    : undefined;
  const currentLabel = currentMenu
    ? currentMenu.title.startsWith('menu.')
      ? t(currentMenu.title)
      : currentMenu.title
    : t('common:title');
  const currentIcon = currentMenu?.icon
    ? headerIconMap[currentMenu.icon]
    : null;

  const items = [
    {
      title: (
        <>
          <HomeOutlined />
          <span>{t('common:home')}</span>
        </>
      ),
    },
    {
      title: (
        <>
          {currentIcon}
          <span>{currentLabel}</span>
        </>
      ),
    },
  ];

  return (
    <header className="layout-header">
      <div className="layout-header-start">
        {leading ? (
          <div className="layout-header-leading">{leading}</div>
        ) : null}
        <div className="layout-header-breadcrumb-shell">
          <Breadcrumb separator=">" items={items} />
        </div>
      </div>
      <div className="layout-header-end">
        <HeaderTools onOpenPreferences={onOpenPreferences} />
        <UserChip />
      </div>
    </header>
  );
}
