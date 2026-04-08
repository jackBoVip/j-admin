/**
 * @file 侧边栏组件。根据权限渲染导航菜单，并可选展示实用工具与用户入口。
 */
import { ApartmentOutlined } from '@ant-design/icons';

import type { PermissionKey } from '@j-admin/contracts';
import { BrandMark } from '@j-admin/ui';

import { HeaderTools } from './header-tools';
import { NavigationMenu } from './menu';
import { UserChip } from './user-chip';

/** 侧边栏属性。 */
interface SidebarProps {
  /** 当前用户权限码集合。 */
  permissions: PermissionKey[];
  /** 当前选中的菜单 key。 */
  selectedKey: string | undefined;
  /** 点击菜单项后的导航回调。 */
  onNavigate: (path: string) => void;
  /** 打开偏好设置抽屉回调。 */
  onOpenPreferences: () => void;
  /** 是否折叠侧边栏（可选）。 */
  collapsed?: boolean;
  /** 是否展示侧边栏的工具区域（可选）。 */
  showUtilities?: boolean;
  /** 自定义 className（可选）。 */
  className?: string;
}

/**
 * 侧边栏。
 * @param permissions - 当前用户权限码集合。
 * @param selectedKey - 当前选中的菜单 key。
 * @param onNavigate - 菜单点击后的导航回调。
 * @param onOpenPreferences - 打开偏好设置回调。
 * @param collapsed - 是否折叠（可选）。
 * @param showUtilities - 是否展示工具区（可选）。
 * @param className - 额外 className（可选）。
 * @returns 渲染后的侧边栏 UI。
 */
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
