/**
 * @file 跨包共享的类型定义、常量与默认数据契约。
 * @packageDocumentation
 */

/** 基座支持的 Ant Design 主题名称列表。 */
export const themeNames = ['default', 'dark', 'glass', 'compact'] as const;
/** 主题名称，取自 {@link themeNames}。 */
export type ThemeName = (typeof themeNames)[number];

/** 国际化支持的语言键列表。 */
export const localeKeys = ['zh-CN', 'en-US'] as const;
/** 语言区域键，取自 {@link localeKeys}。 */
export type LocaleKey = (typeof localeKeys)[number];

/** 微应用业务标识（子应用名称）。 */
export type AppName =
  | 'j-mf03110-user-center'
  | 'j-mf04110-order-center'
  | 'j-mf01110-system-admin';
/** 权限点标识字符串（如菜单、路由所需权限）。 */
export type PermissionKey = string;

/** 演示/占位用的用户信息结构。 */
export interface UserStub {
  id: string;
  name: string;
  roles: string[];
}

/** 微应用清单：供基座注册与加载子应用。 */
export interface AppManifest {
  name: AppName;
  title: string;
  entry: string;
  activeRule: string;
  routeBase: string;
  keepAlive?: boolean;
  icon?: string;
}

/** 侧边栏等处的菜单树节点。 */
export interface MenuNode {
  key: string;
  path: string;
  title: string;
  icon?: string;
  appName?: AppName;
  auth?: PermissionKey[];
  children?: MenuNode[];
}

/** 路由元信息：标题、权限、缓存与面包屑等。 */
export interface RouteMeta {
  title: string;
  auth?: PermissionKey[];
  appName?: AppName;
  cache?: boolean;
  breadcrumb?: string[];
}

/** 按命名空间组织的多语言资源模块。 */
export interface LocaleModule {
  namespace: string;
  resources: Record<LocaleKey, Record<string, unknown>>;
}

/** 基座向子应用注入的桥接数据快照（主题、语言、用户、权限）。 */
export interface ShellBridgeSnapshot {
  theme: ThemeName;
  language: LocaleKey;
  userStub: UserStub;
  permissions: PermissionKey[];
}

/** 子应用侧可用的基座桥接能力（数据 + 事件）。 */
export interface ShellBridge extends ShellBridgeSnapshot {
  emit<T = unknown>(type: string, payload: T): void;
  on<T = unknown>(type: string, listener: (payload: T) => void): () => void;
  setData<T = unknown>(data: T): void;
  getData<T = unknown>(): T | undefined;
}

/** 插件扩展清单：路由、菜单、页面、语言、主题与组件等声明。 */
export interface PluginManifest {
  name: string;
  routes?: RouteMeta[];
  menus?: MenuNode[];
  pages?: string[];
  locales?: LocaleModule[];
  themes?: ThemeName[];
  components?: string[];
}

/** 基座多标签页中的一条标签。 */
export interface TabItem {
  key: string;
  path: string;
  title: string;
  closable?: boolean;
}

/** 默认演示用户，用于无登录态时的占位。 */
export const defaultUserStub: UserStub = {
  id: 'demo-admin',
  name: 'Demo Admin',
  roles: ['admin'],
};
