/**
 * @file 导航菜单组件。根据权限与路由信息渲染菜单项，并支持点击导航。
 */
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
import { toTranslationKey } from '@j-admin/router';
import { useShellStore as useStore } from '@j-admin/store';

/** 图标映射：菜单 icon 名称到具体图标渲染节点。 */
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

function translateMenuTitle(
  titleKey: string,
  translate: (key: string) => string,
) {
  return translate(toTranslationKey(titleKey));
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
    label: translateMenuTitle(menu.titleKey, translate),
    children: children && children.length > 0 ? children : undefined,
    onClick: () => {
      if (menu.path) {
        onNavigate(menu.path);
      }
    },
  };
}

function findAncestorKeys(menus: MenuNode[], key: string): string[] {
  for (const menu of menus) {
    if (menu.key === key) {
      return [];
    }

    if (menu.children && menu.children.length > 0) {
      const descendantTrail = findAncestorKeys(menu.children, key);
      if (
        descendantTrail.length > 0 ||
        menu.children.some((child) => child.key === key)
      ) {
        return [menu.key, ...descendantTrail];
      }
    }
  }

  return [];
}

/** 导航菜单属性。 */
interface NavigationMenuProps {
  permissions: PermissionKey[];
  selectedKey: string | undefined;
  onNavigate: (path: string) => void;
  mode?: 'inline' | 'horizontal';
  collapsed?: boolean;
  className?: string;
}

/**
 * 导航菜单。
 * @param permissions - 当前用户权限码列表，用于过滤可见菜单。
 * @param selectedKey - 当前选中菜单 key。
 * @param onNavigate - 点击菜单项后的导航回调。
 * @param mode - 菜单布局模式（inline 或 horizontal）。
 * @param collapsed - 是否处于折叠状态（影响 inline 菜单展示）。
 * @param className - 额外的 className。
 * @returns 渲染后的导航菜单 UI。
 */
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
  const menuTreeResolved = useStore((state) => state.menuTreeResolved);
  const activeMenuTree = menuTreeResolved ? serviceMenuTree : [];
  const openKeys =
    mode === 'inline' && selectedKey
      ? findAncestorKeys(activeMenuTree, selectedKey)
      : [];

  const menuItems = activeMenuTree
    .map((menu) => toMenuItem(menu, permissions, t, onNavigate))
    .filter(Boolean);

  return (
    <Menu
      mode={mode}
      inlineCollapsed={mode === 'inline' ? collapsed : undefined}
      selectedKeys={selectedKey ? [selectedKey] : []}
      openKeys={openKeys}
      items={menuItems}
      className={className}
    />
  );
}
