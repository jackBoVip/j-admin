import type { ReactNode } from 'react';

import {
  DashboardOutlined,
  SettingOutlined,
  ShoppingCartOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { Menu } from 'antd';
import { useTranslation } from 'react-i18next';

import type { MenuNode, PermissionKey } from '@j-admin/contracts';
import { localMenuTree } from '@j-admin/router';
import { BrandMark } from '@j-admin/ui';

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

interface SidebarProps {
  permissions: PermissionKey[];
  selectedKey: string | undefined;
  onNavigate: (path: string) => void;
}

export function Sidebar({
  permissions,
  selectedKey,
  onNavigate,
}: SidebarProps) {
  const { t } = useTranslation(['menu']);

  const menuItems = localMenuTree
    .filter((menu) => hasPermission(menu, permissions))
    .map((menu) => ({
      key: menu.key,
      icon: menu.icon ? iconMap[menu.icon] : undefined,
      label: t(menu.title),
      onClick: () => onNavigate(menu.path),
    }));

  return (
    <aside className="layout-sidebar">
      <div style={{ padding: 24 }}>
        <BrandMark subtitle="micro-app host" />
      </div>
      <Menu
        mode="inline"
        selectedKeys={selectedKey ? [selectedKey] : []}
        items={menuItems}
        className="layout-menu"
      />
    </aside>
  );
}
