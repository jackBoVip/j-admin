/**
 * @file 子应用定义、微应用清单生成、本地菜单树与按路径查找清单。
 * @packageDocumentation
 */

import type {
  AppManifest,
  AppName,
  MenuNode,
  PermissionKey,
  SearchItem,
} from '@j-admin/contracts';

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
export function createAppManifests(
  entryMap: Record<AppName, string>,
): AppManifest[] {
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

const appPermissionMap: Record<AppName, PermissionKey[]> = {
  'j-mf03110-user-center': ['app:j-mf03110-user-center:view'],
  'j-mf04110-order-center': ['app:j-mf04110-order-center:view'],
  'j-mf01110-system-admin': ['app:j-mf01110-system-admin:view'],
};

export const userCenterRoutePaths = {
  overview: '/overview',
  details: '/details',
} as const;

export const orderCenterRoutePaths = {
  overview: '/overview',
  details: '/details',
} as const;

export const systemAdminRoutePaths = {
  overview: '/overview',
  details: '/details',
} as const;

function toMenuKey(menuTitle: string) {
  return menuTitle.replace(/^menu\./, '');
}

function buildAppPagePath(routeBase: string, routePath: string) {
  return `${routeBase}${routePath.startsWith('/') ? routePath : `/${routePath}`}`;
}

function createMicroAppSearchItems(
  definition: (typeof appDefinitions)[number],
  pages: Array<{
    key: string;
    routePath: string;
    titleKey: string;
    titleNamespace: string;
    searchTerms?: string[];
  }>,
): SearchItem[] {
  return pages.map((page) => ({
    key: page.key,
    path: buildAppPagePath(definition.routeBase, page.routePath),
    routePath: page.routePath,
    owner: definition.name,
    titleKey: page.titleKey,
    titleNamespace: page.titleNamespace,
    groupKey: toMenuKey(definition.menuTitle),
    groupNamespace: 'menu',
    icon: definition.icon,
    auth: appPermissionMap[definition.name],
    searchTerms: page.searchTerms,
  }));
}

export const searchItems: SearchItem[] = [
  {
    key: 'dashboard',
    path: '/dashboard',
    routePath: '/dashboard',
    owner: 'host',
    titleKey: 'dashboard',
    titleNamespace: 'menu',
    groupKey: 'searchHostApp',
    groupNamespace: 'common',
    icon: 'DashboardOutlined',
    searchTerms: ['dashboard', 'overview', 'host', 'pt', 'gk'],
  },
  ...createMicroAppSearchItems(appDefinitions[0], [
    {
      key: 'j-mf03110-user-center:overview',
      routePath: userCenterRoutePaths.overview,
      titleKey: 'overview',
      titleNamespace: 'user',
      searchTerms: ['yh', 'user', 'users', 'overview', 'member'],
    },
    {
      key: 'j-mf03110-user-center:details',
      routePath: userCenterRoutePaths.details,
      titleKey: 'details',
      titleNamespace: 'user',
      searchTerms: ['yh', 'user', 'users', 'details', 'permission', 'state'],
    },
  ]),
  ...createMicroAppSearchItems(appDefinitions[1], [
    {
      key: 'j-mf04110-order-center:overview',
      routePath: orderCenterRoutePaths.overview,
      titleKey: 'overview',
      titleNamespace: 'order',
      searchTerms: ['dd', 'order', 'orders', 'overview', 'fulfillment'],
    },
    {
      key: 'j-mf04110-order-center:details',
      routePath: orderCenterRoutePaths.details,
      titleKey: 'details',
      titleNamespace: 'order',
      searchTerms: ['dd', 'order', 'orders', 'details', 'status'],
    },
  ]),
  ...createMicroAppSearchItems(appDefinitions[2], [
    {
      key: 'j-mf01110-system-admin:overview',
      routePath: systemAdminRoutePaths.overview,
      titleKey: 'overview',
      titleNamespace: 'system',
      searchTerms: ['xt', 'system', 'overview', 'settings', 'platform'],
    },
    {
      key: 'j-mf01110-system-admin:details',
      routePath: systemAdminRoutePaths.details,
      titleKey: 'details',
      titleNamespace: 'system',
      searchTerms: ['xt', 'system', 'details', 'plugin', 'extension'],
    },
  ]),
];

/**
 * 根据当前路径查找第一个路由前缀匹配的微应用清单。
 * @param manifests - 微应用清单列表
 * @param pathname - 当前路径名（如 `location.pathname`）
 * @returns 匹配的清单；无匹配时返回 `undefined`
 */
export function findManifestByPath(manifests: AppManifest[], pathname: string) {
  return manifests.find((manifest) => pathname.startsWith(manifest.routeBase));
}
