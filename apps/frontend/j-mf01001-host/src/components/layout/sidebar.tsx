import { ApartmentOutlined } from '@ant-design/icons';

import type { PermissionKey } from '@j-admin/contracts';
import { BrandMark } from '@j-admin/ui';

import { HeaderTools } from './header-tools';
import { NavigationMenu } from './menu';
import { UserChip } from './user-chip';

interface SidebarProps {
  permissions: PermissionKey[];
  selectedKey: string | undefined;
  onNavigate: (path: string) => void;
  onOpenPreferences: () => void;
  collapsed?: boolean;
  showUtilities?: boolean;
  className?: string;
}

export function Sidebar({
  permissions,
  selectedKey,
  onNavigate,
  onOpenPreferences,
  collapsed = false,
  showUtilities = false,
  className,
}: SidebarProps) {
  return (
    <aside
      className={`layout-sidebar${collapsed ? ' layout-sidebar-collapsed' : ''}${
        className ? ` ${className}` : ''
      }`}
    >
      <div
        className={`layout-sidebar-brand${
          collapsed ? ' layout-sidebar-brand-collapsed' : ''
        }`}
      >
        <span className="layout-sidebar-brand-icon">
          <ApartmentOutlined />
        </span>
        <div
          className={`layout-sidebar-brand-copy${
            collapsed ? ' layout-sidebar-brand-copy-collapsed' : ''
          }`}
          aria-hidden={collapsed}
        >
          <BrandMark subtitle="micro-app host" />
        </div>
      </div>
      <div className="layout-sidebar-menu-shell">
        <NavigationMenu
          permissions={permissions}
          selectedKey={selectedKey}
          onNavigate={onNavigate}
          collapsed={collapsed}
          className="layout-menu"
        />
      </div>
      {showUtilities ? (
        <div className="layout-sidebar-utilities">
          <HeaderTools
            onOpenPreferences={onOpenPreferences}
            className="layout-sidebar-tools"
          />
          <UserChip className="layout-sidebar-user" />
        </div>
      ) : null}
    </aside>
  );
}
