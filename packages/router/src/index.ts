/**
 * @file 子应用定义、路由/动作注册表、动态菜单校验与权限辅助工具。
 * @packageDocumentation
 */

import type {
  ActionMeta,
  AppManifest,
  AppName,
  MenuNode,
  PermissionKey,
  RouteKey,
  RouteMeta,
} from '@j-admin/contracts';

interface AppDefinition {
  name: AppName;
  title: string;
  titleKey: string;
  icon: string;
  routeBase: string;
  defaultPath: string;
  entryRouteKey: RouteKey;
}

/** 用户中心子应用内部路由。 */
export const userCenterRoutePaths = {
  root: '/',
  overview: '/overview',
  details: '/details',
} as const;

/** 订单中心子应用内部路由。 */
export const orderCenterRoutePaths = {
  root: '/',
  overview: '/overview',
  details: '/details',
} as const;

/** 系统管理子应用内部路由。 */
export const systemAdminRoutePaths = {
  root: '/',
  overview: '/overview',
  details: '/details',
} as const;

/** 基础子应用定义。 */
export const appDefinitions: AppDefinition[] = [
  {
    name: 'j-mf03110-user-center',
    title: 'User Center',
    titleKey: 'menu.users',
    icon: 'TeamOutlined',
    routeBase: '/apps/user',
    defaultPath: '/apps/user',
    entryRouteKey: 'j-mf03110-user-center',
  },
  {
    name: 'j-mf04110-order-center',
    title: 'Order Center',
    titleKey: 'menu.orders',
    icon: 'ShoppingCartOutlined',
    routeBase: '/apps/order',
    defaultPath: '/apps/order',
    entryRouteKey: 'j-mf04110-order-center',
  },
  {
    name: 'j-mf01110-system-admin',
    title: 'System Admin',
    titleKey: 'menu.system',
    icon: 'SettingOutlined',
    routeBase: '/apps/system',
    defaultPath: '/apps/system',
    entryRouteKey: 'j-mf01110-system-admin',
  },
];

const appPermissionMap: Record<AppName, PermissionKey> = {
  'j-mf03110-user-center': 'app:j-mf03110-user-center:view',
  'j-mf04110-order-center': 'app:j-mf04110-order-center:view',
  'j-mf01110-system-admin': 'app:j-mf01110-system-admin:view',
};

const pagePermissionMap = {
  'j-mf03110-user-center:overview': 'page:j-mf03110-user-center:overview:view',
  'j-mf03110-user-center:details': 'page:j-mf03110-user-center:details:view',
  'j-mf04110-order-center:overview':
    'page:j-mf04110-order-center:overview:view',
  'j-mf04110-order-center:details': 'page:j-mf04110-order-center:details:view',
  'j-mf01110-system-admin:overview':
    'page:j-mf01110-system-admin:overview:view',
  'j-mf01110-system-admin:details': 'page:j-mf01110-system-admin:details:view',
} as const satisfies Record<RouteKey, PermissionKey>;

const routeRegistryEntries: RouteMeta[] = [
  {
    key: 'dashboard',
    path: '/dashboard',
    titleKey: 'menu.dashboard',
    menuKey: 'dashboard',
    icon: 'DashboardOutlined',
    searchTerms: ['dashboard', 'overview', 'host', 'platform'],
  },
  {
    key: 'j-mf03110-user-center',
    path: '/apps/user',
    titleKey: 'menu.users',
    menuKey: 'j-mf03110-user-center',
    appName: 'j-mf03110-user-center',
    icon: 'TeamOutlined',
    auth: [appPermissionMap['j-mf03110-user-center']],
    searchTerms: ['user', 'users', 'member'],
  },
  {
    key: 'j-mf03110-user-center:overview',
    path: '/apps/user/overview',
    titleKey: 'user.overview',
    menuKey: 'j-mf03110-user-center:overview',
    parentMenuKey: 'j-mf03110-user-center',
    appName: 'j-mf03110-user-center',
    icon: 'TeamOutlined',
    auth: [pagePermissionMap['j-mf03110-user-center:overview']],
    searchTerms: ['user', 'overview', 'member'],
  },
  {
    key: 'j-mf03110-user-center:details',
    path: '/apps/user/details',
    titleKey: 'user.details',
    menuKey: 'j-mf03110-user-center:details',
    parentMenuKey: 'j-mf03110-user-center',
    appName: 'j-mf03110-user-center',
    icon: 'TeamOutlined',
    auth: [pagePermissionMap['j-mf03110-user-center:details']],
    searchTerms: ['user', 'details', 'permission', 'state'],
  },
  {
    key: 'j-mf04110-order-center',
    path: '/apps/order',
    titleKey: 'menu.orders',
    menuKey: 'j-mf04110-order-center',
    appName: 'j-mf04110-order-center',
    icon: 'ShoppingCartOutlined',
    auth: [appPermissionMap['j-mf04110-order-center']],
    searchTerms: ['order', 'orders'],
  },
  {
    key: 'j-mf04110-order-center:overview',
    path: '/apps/order/overview',
    titleKey: 'order.overview',
    menuKey: 'j-mf04110-order-center:overview',
    parentMenuKey: 'j-mf04110-order-center',
    appName: 'j-mf04110-order-center',
    icon: 'ShoppingCartOutlined',
    auth: [pagePermissionMap['j-mf04110-order-center:overview']],
    searchTerms: ['order', 'orders', 'overview', 'fulfillment'],
  },
  {
    key: 'j-mf04110-order-center:details',
    path: '/apps/order/details',
    titleKey: 'order.details',
    menuKey: 'j-mf04110-order-center:details',
    parentMenuKey: 'j-mf04110-order-center',
    appName: 'j-mf04110-order-center',
    icon: 'ShoppingCartOutlined',
    auth: [pagePermissionMap['j-mf04110-order-center:details']],
    searchTerms: ['order', 'orders', 'details', 'status'],
  },
  {
    key: 'j-mf01110-system-admin',
    path: '/apps/system',
    titleKey: 'menu.system',
    menuKey: 'j-mf01110-system-admin',
    appName: 'j-mf01110-system-admin',
    icon: 'SettingOutlined',
    auth: [appPermissionMap['j-mf01110-system-admin']],
    searchTerms: ['system', 'settings'],
  },
  {
    key: 'j-mf01110-system-admin:overview',
    path: '/apps/system/overview',
    titleKey: 'system.overview',
    menuKey: 'j-mf01110-system-admin:overview',
    parentMenuKey: 'j-mf01110-system-admin',
    appName: 'j-mf01110-system-admin',
    icon: 'SettingOutlined',
    auth: [pagePermissionMap['j-mf01110-system-admin:overview']],
    searchTerms: ['system', 'overview', 'settings', 'platform'],
  },
  {
    key: 'j-mf01110-system-admin:details',
    path: '/apps/system/details',
    titleKey: 'system.details',
    menuKey: 'j-mf01110-system-admin:details',
    parentMenuKey: 'j-mf01110-system-admin',
    appName: 'j-mf01110-system-admin',
    icon: 'SettingOutlined',
    auth: [pagePermissionMap['j-mf01110-system-admin:details']],
    searchTerms: ['system', 'details', 'plugin', 'extension'],
  },
];

/** 动态激活的合法路由注册表。 */
export const routeRegistry = routeRegistryEntries.map((route) => ({
  ...route,
  auth: route.auth ? [...route.auth] : undefined,
  searchTerms: route.searchTerms ? [...route.searchTerms] : undefined,
}));

/** 动作权限注册表。 */
export const actionRegistry: ActionMeta[] = [
  {
    key: 'j-mf03110-user-center:send-message',
    permission: 'action:j-mf03110-user-center:send-message:use',
    ownerRouteKey: 'j-mf03110-user-center:overview',
  },
  {
    key: 'j-mf04110-order-center:push-status',
    permission: 'action:j-mf04110-order-center:push-status:use',
    ownerRouteKey: 'j-mf04110-order-center:overview',
  },
  {
    key: 'j-mf01110-system-admin:push-event',
    permission: 'action:j-mf01110-system-admin:push-event:use',
    ownerRouteKey: 'j-mf01110-system-admin:overview',
  },
  {
    key: 'j-mf01110-system-admin:toggle-feature',
    permission: 'action:j-mf01110-system-admin:toggle-feature:use',
    ownerRouteKey: 'j-mf01110-system-admin:details',
  },
];

/** 按 `key` 索引的路由注册表。 */
export const routeRegistryByKey = Object.fromEntries(
  routeRegistry.map((route) => [route.key, route]),
) as Record<RouteKey, RouteMeta>;

/** 按 `key` 索引的动作注册表。 */
export const actionRegistryByKey = Object.fromEntries(
  actionRegistry.map((action) => [action.key, action]),
) as Record<string, ActionMeta>;

function findAppDefinitionByName(name: AppName) {
  return appDefinitions.find((definition) => definition.name === name);
}

function buildMenuNode(routeKey: RouteKey, children?: MenuNode[]): MenuNode {
  const route = routeRegistryByKey[routeKey];

  return {
    key: route.menuKey,
    routeKey: route.key,
    path: route.path,
    titleKey: route.titleKey,
    icon: route.icon,
    appName: route.appName,
    auth: route.auth ? [...route.auth] : undefined,
    searchTerms: route.searchTerms ? [...route.searchTerms] : undefined,
    children: children && children.length > 0 ? children : undefined,
  };
}

/** 本地合法菜单树：用于后端菜单校验与无服务端菜单时的结构参考。 */
export const localMenuTree: MenuNode[] = [
  buildMenuNode('dashboard'),
  buildMenuNode('j-mf03110-user-center', [
    buildMenuNode('j-mf03110-user-center:overview'),
    buildMenuNode('j-mf03110-user-center:details'),
  ]),
  buildMenuNode('j-mf04110-order-center', [
    buildMenuNode('j-mf04110-order-center:overview'),
    buildMenuNode('j-mf04110-order-center:details'),
  ]),
  buildMenuNode('j-mf01110-system-admin', [
    buildMenuNode('j-mf01110-system-admin:overview'),
    buildMenuNode('j-mf01110-system-admin:details'),
  ]),
];

const menuRegistryByKey = flattenMenuTree(localMenuTree).reduce<
  Record<string, { node: MenuNode; parentKey?: string }>
>((registry, entry) => {
  registry[entry.node.key] = {
    node: entry.node,
    parentKey: entry.parentKey,
  };
  return registry;
}, {});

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

function normalizePathname(pathname: string) {
  if (pathname === '/') {
    return pathname;
  }

  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

function sortStringArray(values?: string[]) {
  return [...(values ?? [])].sort();
}

function areStringArraysEqual(left?: string[], right?: string[]) {
  const normalizedLeft = sortStringArray(left);
  const normalizedRight = sortStringArray(right);

  if (normalizedLeft.length !== normalizedRight.length) {
    return false;
  }

  return normalizedLeft.every(
    (value, index) => value === normalizedRight[index],
  );
}

function flattenMenuTree(
  menus: MenuNode[],
  parentKey?: string,
): Array<{ node: MenuNode; parentKey?: string }> {
  return menus.flatMap((menu) => [
    {
      node: menu,
      parentKey,
    },
    ...flattenMenuTree(menu.children ?? [], menu.key),
  ]);
}

function cloneMenuNode(node: MenuNode, children?: MenuNode[]): MenuNode {
  return {
    ...node,
    auth: node.auth ? [...node.auth] : undefined,
    searchTerms: node.searchTerms ? [...node.searchTerms] : undefined,
    children: children && children.length > 0 ? children : undefined,
  };
}

function normalizeTitleKey(titleKey: string) {
  return titleKey.replace(/:/g, '.');
}

/** 将 `menu.dashboard` 这类键转换为 `menu:dashboard` 形式，便于直接传入 `t()`。 */
export function toTranslationKey(titleKey: string) {
  const normalized = normalizeTitleKey(titleKey);
  const dotIndex = normalized.indexOf('.');

  if (dotIndex < 0) {
    return normalized;
  }

  return `${normalized.slice(0, dotIndex)}:${normalized.slice(dotIndex + 1)}`;
}

/** 判断给定权限集合是否满足访问要求。 */
export function hasPermission(
  requiredPermissions: PermissionKey[] | undefined,
  permissions: PermissionKey[],
) {
  if (!requiredPermissions || requiredPermissions.length === 0) {
    return true;
  }

  return requiredPermissions.some((permission) =>
    permissions.includes(permission),
  );
}

/** 根据路径查找已注册路由。 */
export function findRouteMetaByPath(pathname: string) {
  const normalizedPathname = normalizePathname(pathname);

  return routeRegistry.find(
    (route) => normalizePathname(route.path) === normalizedPathname,
  );
}

/** 根据路径查找匹配的微应用清单。 */
export function findManifestByPath(manifests: AppManifest[], pathname: string) {
  const route = findRouteMetaByPath(pathname);

  if (route?.appName) {
    return manifests.find((manifest) => manifest.name === route.appName);
  }

  return manifests.find((manifest) =>
    normalizePathname(pathname).startsWith(manifest.routeBase),
  );
}

/** 在菜单树中查找与当前路径最深匹配的节点。 */
export function findDeepestMenuMatch(menus: MenuNode[], pathname: string) {
  const normalizedPathname = normalizePathname(pathname);
  let matchedNode: MenuNode | undefined;

  for (const menu of flattenMenuTree(menus).map((entry) => entry.node)) {
    const normalizedMenuPath = normalizePathname(menu.path);
    const exactMatch = normalizedMenuPath === normalizedPathname;
    const nestedMatch =
      normalizedPathname.startsWith(`${normalizedMenuPath}/`) &&
      normalizedMenuPath !== '/';

    if (!exactMatch && !nestedMatch) {
      continue;
    }

    if (!matchedNode || normalizedMenuPath.length > matchedNode.path.length) {
      matchedNode = menu;
    }
  }

  return matchedNode;
}

/** 从当前菜单树中提取可访问路由键集合。 */
export function collectAccessibleRouteKeys(menuTree: MenuNode[]) {
  return flattenMenuTree(menuTree).map((entry) => entry.node.routeKey);
}

/** 解析菜单树中的第一个可访问路径。 */
export function resolveFirstAccessiblePath(menuTree: MenuNode[]) {
  return flattenMenuTree(menuTree)
    .map((entry) => entry.node)
    .find((menu) => Boolean(menu.path))?.path;
}

/** 解析子应用内首个可访问页面路径（基于 basename 的相对路径）。 */
export function resolveFirstAccessibleChildPath(
  appName: AppName,
  accessibleRouteKeys: RouteKey[],
) {
  const accessibleRouteKeySet = new Set(accessibleRouteKeys);

  const firstPageRoute = routeRegistry.find(
    (route) =>
      route.appName === appName &&
      route.parentMenuKey === appName &&
      accessibleRouteKeySet.has(route.key),
  );

  if (firstPageRoute) {
    const appDefinition = findAppDefinitionByName(appName);
    const routeBase = appDefinition?.routeBase ?? '';

    return firstPageRoute.path.startsWith(routeBase)
      ? firstPageRoute.path.slice(routeBase.length) || '/'
      : firstPageRoute.path;
  }

  return accessibleRouteKeySet.has(appName) ? '/' : undefined;
}

/** 解析指定子应用在宿主中的入口路径。 */
export function resolveAppEntryPath(
  appName: AppName,
  accessibleRouteKeys: RouteKey[],
) {
  const appDefinition = findAppDefinitionByName(appName);

  if (!appDefinition) {
    return undefined;
  }

  return accessibleRouteKeys.includes(appName)
    ? appDefinition.routeBase
    : undefined;
}

/** 动态菜单校验问题。 */
export interface MenuValidationIssue {
  key: string;
  routeKey: RouteKey;
  path: string;
  code:
    | 'unknown-menu-key'
    | 'unknown-route-key'
    | 'mismatched-route-key'
    | 'mismatched-path'
    | 'mismatched-title-key'
    | 'mismatched-app-name'
    | 'mismatched-auth'
    | 'mismatched-icon'
    | 'mismatched-search-terms'
    | 'mismatched-parent';
  message: string;
}

function validateMenuNode(
  menu: MenuNode,
  parentKey: string | undefined,
  issues: MenuValidationIssue[],
): MenuNode | undefined {
  const registryEntry = menuRegistryByKey[menu.key];

  if (!registryEntry) {
    issues.push({
      key: menu.key,
      routeKey: menu.routeKey,
      path: menu.path,
      code: 'unknown-menu-key',
      message: `Menu key "${menu.key}" is not registered locally.`,
    });
    return undefined;
  }

  const expectedNode = registryEntry.node;
  const expectedRoute = routeRegistryByKey[expectedNode.routeKey];

  if (!expectedRoute) {
    issues.push({
      key: menu.key,
      routeKey: menu.routeKey,
      path: menu.path,
      code: 'unknown-route-key',
      message: `Route key "${menu.routeKey}" is not registered locally.`,
    });
    return undefined;
  }

  const issueBase = {
    key: menu.key,
    routeKey: menu.routeKey,
    path: menu.path,
  } as const;

  if (menu.routeKey !== expectedNode.routeKey) {
    issues.push({
      ...issueBase,
      code: 'mismatched-route-key',
      message: `Menu "${menu.key}" route key does not match local registry.`,
    });
    return undefined;
  }

  if (normalizePathname(menu.path) !== normalizePathname(expectedNode.path)) {
    issues.push({
      ...issueBase,
      code: 'mismatched-path',
      message: `Menu "${menu.key}" path does not match local registry.`,
    });
    return undefined;
  }

  if (
    normalizeTitleKey(menu.titleKey) !==
    normalizeTitleKey(expectedNode.titleKey)
  ) {
    issues.push({
      ...issueBase,
      code: 'mismatched-title-key',
      message: `Menu "${menu.key}" title key does not match local registry.`,
    });
    return undefined;
  }

  if ((menu.appName ?? undefined) !== (expectedNode.appName ?? undefined)) {
    issues.push({
      ...issueBase,
      code: 'mismatched-app-name',
      message: `Menu "${menu.key}" app name does not match local registry.`,
    });
    return undefined;
  }

  if (!areStringArraysEqual(menu.auth, expectedNode.auth)) {
    issues.push({
      ...issueBase,
      code: 'mismatched-auth',
      message: `Menu "${menu.key}" permissions do not match local registry.`,
    });
    return undefined;
  }

  if ((menu.icon ?? undefined) !== (expectedNode.icon ?? undefined)) {
    issues.push({
      ...issueBase,
      code: 'mismatched-icon',
      message: `Menu "${menu.key}" icon does not match local registry.`,
    });
    return undefined;
  }

  if (!areStringArraysEqual(menu.searchTerms, expectedNode.searchTerms)) {
    issues.push({
      ...issueBase,
      code: 'mismatched-search-terms',
      message: `Menu "${menu.key}" search terms do not match local registry.`,
    });
    return undefined;
  }

  if (registryEntry.parentKey !== parentKey) {
    issues.push({
      ...issueBase,
      code: 'mismatched-parent',
      message: `Menu "${menu.key}" parent hierarchy does not match local registry.`,
    });
    return undefined;
  }

  const children = (menu.children ?? [])
    .map((child) => validateMenuNode(child, menu.key, issues))
    .filter((child): child is MenuNode => Boolean(child));

  return cloneMenuNode(menu, children);
}

/** 校验服务端动态菜单树，并剔除与本地注册表不一致的节点。 */
export function validateMenuTree(menuTree: MenuNode[]) {
  const issues: MenuValidationIssue[] = [];
  const validatedMenuTree = menuTree
    .map((menu) => validateMenuNode(menu, undefined, issues))
    .filter((menu): menu is MenuNode => Boolean(menu));

  return {
    menuTree: validatedMenuTree,
    issues,
    accessibleRouteKeys: collectAccessibleRouteKeys(validatedMenuTree),
  };
}

/** 根据当前路径查找菜单校验问题。 */
export function findMenuValidationIssueByPath(
  issues: MenuValidationIssue[],
  pathname: string,
) {
  const normalizedPathname = normalizePathname(pathname);
  return issues.find(
    (issue) => normalizePathname(issue.path) === normalizedPathname,
  );
}

/** 解析给定权限集合可直推导的可访问路由键。 */
export function getAccessibleRouteKeysFromPermissions(
  permissions: PermissionKey[],
  appName?: AppName,
) {
  return routeRegistry
    .filter(
      (route) =>
        (!appName || route.appName === appName) &&
        hasPermission(route.auth, permissions),
    )
    .map((route) => route.key);
}

/** 创建统一权限检查器。 */
export function createPermissionChecker(
  permissions: PermissionKey[],
  accessibleRouteKeys = getAccessibleRouteKeysFromPermissions(permissions),
) {
  const permissionSet = new Set(permissions);
  const accessibleRouteKeySet = new Set(accessibleRouteKeys);

  return {
    can(identifier: string) {
      const action = actionRegistryByKey[identifier];

      if (action) {
        return permissionSet.has(action.permission);
      }

      const route = routeRegistryByKey[identifier];

      if (route) {
        return accessibleRouteKeySet.has(route.key);
      }

      return permissionSet.has(identifier);
    },
    canAction(actionKey: string) {
      const action = actionRegistryByKey[actionKey];
      return action ? permissionSet.has(action.permission) : false;
    },
    canRoute(routeKey: RouteKey) {
      return accessibleRouteKeySet.has(routeKey);
    },
  };
}

/** 常用路由键集合。 */
export const routeKeys = {
  dashboard: 'dashboard',
  userRoot: 'j-mf03110-user-center',
  userOverview: 'j-mf03110-user-center:overview',
  userDetails: 'j-mf03110-user-center:details',
  orderRoot: 'j-mf04110-order-center',
  orderOverview: 'j-mf04110-order-center:overview',
  orderDetails: 'j-mf04110-order-center:details',
  systemRoot: 'j-mf01110-system-admin',
  systemOverview: 'j-mf01110-system-admin:overview',
  systemDetails: 'j-mf01110-system-admin:details',
} as const;

/** 常用动作键集合。 */
export const actionKeys = {
  userSendMessage: 'j-mf03110-user-center:send-message',
  orderPushStatus: 'j-mf04110-order-center:push-status',
  systemPushEvent: 'j-mf01110-system-admin:push-event',
  systemToggleFeature: 'j-mf01110-system-admin:toggle-feature',
} as const;
