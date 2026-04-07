import type { ReactNode } from 'react';

import {
  DashboardOutlined,
  SettingOutlined,
  ShoppingCartOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { Menu, type MenuProps } from 'antd';
import { useTranslation } from 'react-i18next';

import type { MenuNode, PermissionKey } from '@j-admin/contracts';
import { localMenuTree } from '@j-admin/router';
import { useShellStore as useStore } from '@j-admin/store';

const iconMap: Record<string, ReactNode> = {
  DashboardOutlined: <DashboardOutlined />,
  SettingOutlined: <SettingOutlined />,
  ShoppingCartOutlined: <ShoppingCartOutlined />,
  TeamOutlined: <TeamOutlined />,
};

function hasPermission(menu: MenuNode, permissions: PermissionKey[]) {
  if (!menu.auth || menu.auth.length === 0) {
    return true;
  }

  return menu.auth.some((permission) => permissions.includes(permission));
}

function translateMenuTitle(title: string, translate: (key: string) => string) {
  if (title.startsWith('menu.')) {
    return translate(title);
  }

  return title;
}

function toMenuItem(
  menu: MenuNode,
  permissions: PermissionKey[],
  translate: (key: string) => string,
  onNavigate: (path: string) => void,
): NonNullable<MenuProps['items']>[number] | null {
  if (!hasPermission(menu, permissions)) {
    return null;
  }

  const children = menu.children
    ?.map((childMenu) =>
      toMenuItem(childMenu, permissions, translate, onNavigate),
    )
    .filter(Boolean);

  return {
    key: menu.key,
    icon: menu.icon ? iconMap[menu.icon] : undefined,
    label: translateMenuTitle(menu.title, translate),
    children: children && children.length > 0 ? children : undefined,
    onClick: () => {
      if (menu.path) {
        onNavigate(menu.path);
      }
    },
  };
}

interface NavigationMenuProps {
  permissions: PermissionKey[];
  selectedKey: string | undefined;
  onNavigate: (path: string) => void;
  mode?: 'inline' | 'horizontal';
  collapsed?: boolean;
  className?: string;
}

export function NavigationMenu({
  permissions,
  selectedKey,
  onNavigate,
  mode = 'inline',
  collapsed = false,
  className,
}: NavigationMenuProps) {
  const { t } = useTranslation(['menu']);
  const serviceMenuTree = useStore((state) => state.menuTree);
  const activeMenuTree =
    serviceMenuTree.length > 0 ? serviceMenuTree : localMenuTree;

  const menuItems = activeMenuTree
    .map((menu) => toMenuItem(menu, permissions, t, onNavigate))
    .filter(Boolean);

  return (
    <Menu
      mode={mode}
      inlineCollapsed={mode === 'inline' ? collapsed : undefined}
      selectedKeys={selectedKey ? [selectedKey] : []}
      items={menuItems}
      className={className}
    />
  );
}
