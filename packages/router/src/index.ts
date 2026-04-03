/**
 * @file 子应用定义、微应用清单生成、本地菜单树与按路径查找清单。
 * @packageDocumentation
 */

import type { AppManifest, AppName, MenuNode } from '@j-admin/contracts';

/** 内置子应用的展示名、菜单键、图标与路由前缀等静态定义。 */
export const appDefinitions: Array<{
  name: AppName;
  title: string;
  menuTitle: string;
  icon: string;
  routeBase: string;
  defaultPath: string;
}> = [
  {
    name: 'j-mf03110-user-center',
    title: 'User Center',
    menuTitle: 'menu.users',
    icon: 'TeamOutlined',
    routeBase: '/apps/user',
    defaultPath: '/apps/user/overview',
  },
  {
    name: 'j-mf04110-order-center',
    title: 'Order Center',
    menuTitle: 'menu.orders',
    icon: 'ShoppingCartOutlined',
    routeBase: '/apps/order',
    defaultPath: '/apps/order/overview',
  },
  {
    name: 'j-mf01110-system-admin',
    title: 'System Admin',
    menuTitle: 'menu.system',
    icon: 'SettingOutlined',
    routeBase: '/apps/system',
    defaultPath: '/apps/system/overview',
  },
];

/**
 * 根据各子应用的入口 URL 映射生成 {@link AppManifest} 数组。
 * @param entryMap - 子应用名称到入口地址的映射
 * @returns 可供 micro-app 注册的清单列表
 */
export function createAppManifests(entryMap: Record<AppName, string>): AppManifest[] {
  return appDefinitions.map((definition) => ({
    name: definition.name,
    title: definition.title,
    entry: entryMap[definition.name],
    activeRule: definition.routeBase,
    routeBase: definition.routeBase,
    icon: definition.icon,
    keepAlive: true,
  }));
}

/** 基座本地路由对应的菜单树（含仪表盘与各子应用入口）。 */
export const localMenuTree: MenuNode[] = [
  {
    key: 'dashboard',
    path: '/dashboard',
    title: 'menu.dashboard',
    icon: 'DashboardOutlined',
  },
  ...appDefinitions.map((definition) => ({
    key: definition.name,
    path: definition.defaultPath,
    title: definition.menuTitle,
    icon: definition.icon,
    appName: definition.name,
    auth: [`app:${definition.name}:view`],
  })),
];

/**
 * 根据当前路径查找第一个路由前缀匹配的微应用清单。
 * @param manifests - 微应用清单列表
 * @param pathname - 当前路径名（如 `location.pathname`）
 * @returns 匹配的清单；无匹配时为 `undefined`
 */
export function findManifestByPath(manifests: AppManifest[], pathname: string) {
  return manifests.find((manifest) => pathname.startsWith(manifest.routeBase));
}
