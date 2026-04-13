/**
 * @file 应用页头组件。展示面包屑导航、页头工具按钮与用户入口。
 */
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

import type { MenuNode } from '@j-admin/contracts';
import { toTranslationKey } from '@j-admin/router';
import { useShellStore as useStore } from '@j-admin/store';

import { HeaderTools } from './header-tools';
import { UserChip } from './user-chip';

/** 页头属性。 */
interface HeaderProps {
  /** 打开偏好设置抽屉的回调。 */
  onOpenPreferences: () => void;
  /** 页头左侧（或自定义触发器）渲染内容。 */
  leading?: ReactNode;
  /** 当前激活菜单 key，用于确定面包屑标签与图标。 */
  currentKey?: string;
}

/** 图标映射：菜单 icon 名称到具体图标的映射表。 */
const headerIconMap: Record<string, ReactNode> = {
  DashboardOutlined: <DashboardOutlined />,
  SettingOutlined: <SettingOutlined />,
  ShoppingCartOutlined: <ShoppingCartOutlined />,
  TeamOutlined: <TeamOutlined />,
};

function findMenuTrail(menuTree: MenuNode[], key: string): MenuNode[] {
  for (const menu of menuTree) {
    if (menu.key === key) {
      return [menu];
    }

    if (menu.children && menu.children.length > 0) {
      const targetTrail = findMenuTrail(menu.children, key);
      if (targetTrail.length > 0) {
        return [menu, ...targetTrail];
      }
    }
  }

  return [];
}

/**
 * 页头组件。
 * @param onOpenPreferences - 打开偏好设置抽屉回调。
 * @param leading - 页头左侧自定义内容。
 * @param currentKey - 当前激活菜单 key（用于计算面包屑）。
 * @returns 渲染后的页头 UI。
 */
export function Header({
  onOpenPreferences,
  leading,
  currentKey,
}: HeaderProps) {
  const { t } = useTranslation(['common', 'menu', 'user', 'order', 'system']);
  const serviceMenuTree = useStore((state) => state.menuTree);
  const menuTreeResolved = useStore((state) => state.menuTreeResolved);
  const activeMenuTree = menuTreeResolved ? serviceMenuTree : [];
  const menuTrail = currentKey ? findMenuTrail(activeMenuTree, currentKey) : [];

  const items = [
    {
      title: (
        <>
          <HomeOutlined />
          <span>{t('common:home')}</span>
        </>
      ),
    },
    ...(menuTrail.length > 0
      ? menuTrail.map((menu, index) => ({
          title: (
            <>
              {index === menuTrail.length - 1 && menu.icon
                ? headerIconMap[menu.icon]
                : null}
              <span>{t(toTranslationKey(menu.titleKey))}</span>
            </>
          ),
        }))
      : [
          {
            title: <span>{t('common:title')}</span>,
          },
        ]),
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
