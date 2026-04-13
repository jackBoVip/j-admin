/**
 * @file 跨包共享的类型定义、常量与默认数据契约。
 * @packageDocumentation
 */

/** 基座支持的主题名称列表。 */
export const themeNames = [
  'default',
  'dark',
  'glass',
  'compact',
  'graphite',
  'linen',
  'cypress',
  'ember',
] as const;

/** 主题名称，取自 {@link themeNames}。 */
export type ThemeName = (typeof themeNames)[number];

/** 基座支持的布局预设列表。 */
export const layoutPresetNames = [
  'header-content-footer',
  'header-sider',
  'header-sider-2',
  'sider',
  'custom-trigger',
  'responsive',
  'fixed-header',
  'fixed-sider',
] as const;

/** 布局预设名称，取自 {@link layoutPresetNames}。 */
export type LayoutPreset = (typeof layoutPresetNames)[number];

/** 动效偏好类型。 */
export type MotionPreference = 'standard' | 'reduced';

/** 国际化支持的语言键常量列表。 */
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
/** 路由注册键。 */
export type RouteKey = string;
/** 动作注册键。 */
export type ActionKey = string;
/** 宿主支持的登录方式。 */
export type AuthProvider = 'password' | 'wechat' | 'dingtalk' | 'feishu';

/** 通用响应包裹结构。 */
export interface ApiResponse<T> {
  code: string;
  message: string;
  data: T;
  traceId: string;
}

/** 演示/占位用的用户信息结构。 */
export interface UserStub {
  id: string;
  name: string;
  roles: string[];
}

/** 认证会话快照。 */
export interface AuthSession {
  account: string;
  provider: AuthProvider;
  user: UserStub;
  permissions: PermissionKey[];
  authenticatedAt: string;
  tenantId: string;
  userId: string;
  sessionId: string;
  displayName: string;
}

/** 认证令牌集合。 */
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresAt?: string;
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
  routeKey: RouteKey;
  path: string;
  titleKey: string;
  icon?: string;
  appName?: AppName;
  auth?: PermissionKey[];
  children?: MenuNode[];
  searchTerms?: string[];
}

/** 路由元信息：标题、权限、缓存与面包屑等。 */
export interface RouteMeta {
  key: RouteKey;
  path: string;
  titleKey: string;
  menuKey: string;
  auth?: PermissionKey[];
  appName?: AppName;
  icon?: string;
  cache?: boolean;
  searchTerms?: string[];
  parentMenuKey?: string;
}

/** 动作级权限元信息。 */
export interface ActionMeta {
  key: ActionKey;
  permission: PermissionKey;
  ownerRouteKey: RouteKey;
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
  accessibleRouteKeys: RouteKey[];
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
  icon?: string;
  closable?: boolean;
  pinned?: boolean;
}

/** 顶栏搜索面板中的可导航条目。 */
export interface SearchItem {
  key: string;
  path: string;
  routeKey: RouteKey;
  owner: AppName | 'host';
  titleKey: string;
  groupKey: string;
  icon?: string;
  auth?: PermissionKey[];
  searchTerms?: string[];
}

/** 滑动拼图挑战数据。 */
export interface CaptchaChallenge {
  id: string;
  width: number;
  height: number;
  pieceSize: number;
  pieceY: number;
  targetX: number;
  tolerance: number;
  seed: number;
  status: 'idle' | 'verified' | 'failed';
}

/** 拼图验证码校验请求。 */
export interface CaptchaVerifyPayload {
  challengeId: string;
  value: number;
}

/** 拼图验证码校验结果。 */
export interface CaptchaVerifyResult {
  challenge: CaptchaChallenge;
  verified: boolean;
}

/** 登录凭证公钥挑战。 */
export interface LoginCredentialChallenge {
  keyId: string;
  publicKey: string;
  expiresAt: string;
}

/** 登录凭证加密信封。 */
export interface LoginCredentialEnvelope {
  encryptedKey: string;
  iv: string;
  ciphertext: string;
}

/** 账号密码或第三方登录提交载荷。 */
export interface LoginPayload {
  account: string;
  provider: AuthProvider;
  password?: string;
  captchaId?: string;
  credentialKeyId?: string;
  credentialEnvelope?: LoginCredentialEnvelope;
}

/** 登录返回结果。 */
export interface LoginResult {
  session: AuthSession;
  tokens: AuthTokens;
}

/** 刷新 token 请求载荷。 */
export interface RefreshTokenPayload {
  refreshToken: string;
}

/** 刷新 token 返回结果。 */
export interface RefreshTokenResult {
  tokens: AuthTokens;
}

/** 当前用户接口返回。 */
export interface CurrentUserResult {
  session: AuthSession;
}

/** 登出请求。 */
export interface LogoutPayload {
  refreshToken?: string;
}

/** 找回密码提交流程载荷。 */
export interface PasswordResetPayload {
  account: string;
  code: string;
  password: string;
}

/** 找回密码验证码发送返回结果。 */
export interface PasswordResetCodeResult {
  account: string;
  cooldownSeconds: number;
  maskedDestination: string;
  demoCode?: string;
}

/** 找回密码验证码校验请求。 */
export interface PasswordResetVerifyPayload {
  account: string;
  code: string;
}

/** 找回密码验证码校验返回结果。 */
export interface PasswordResetVerifyResult {
  account: string;
}

/** 重置密码返回结果。 */
export interface PasswordResetResult {
  account: string;
  updatedAt: string;
}

/** 宿主偏好设置数据结构。 */
export interface HostPreferences {
  theme: ThemeName;
  layoutPreset: LayoutPreset;
  language: LocaleKey;
  motion: MotionPreference;
  notificationsBadge: boolean;
}

/** 默认演示用户，用于无登录态时的占位。 */
export const defaultUserStub: UserStub = {
  id: 'demo-admin',
  name: 'Demo Admin',
  roles: ['admin'],
};

/** 默认宿主偏好配置。 */
export const defaultHostPreferences: HostPreferences = {
  theme: 'default',
  layoutPreset: 'header-sider',
  language: 'zh-CN',
  motion: 'standard',
  notificationsBadge: true,
};
