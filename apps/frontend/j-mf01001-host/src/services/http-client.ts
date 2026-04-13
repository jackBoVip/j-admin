/**
 * @file 鉴权相关的 HTTP 客户端与请求封装。
 */
import axios from 'axios';

import type {
  ApiResponse,
  CurrentUserResult,
  LoginCredentialChallenge,
  LogoutPayload,
  MenuNode,
  RefreshTokenPayload,
  RefreshTokenResult,
} from '@j-admin/contracts';
import { createHttpClient, unwrapApiResponse } from '@j-admin/http';
import { useShellStore } from '@j-admin/store';

import { getLoginRedirectUrl } from '@/utils/auth-routing';

const apiBaseURL = import.meta.env.VITE_API_BASE_URL?.trim() || undefined;

/** 鉴权 API 路径配置。用于构建认证相关请求端点。 */
export const authApiPaths = {
  captchaChallenge:
    import.meta.env.VITE_AUTH_CAPTCHA_CHALLENGE_PATH ??
    '/auth/captcha/challenge',
  captchaVerify:
    import.meta.env.VITE_AUTH_CAPTCHA_VERIFY_PATH ?? '/auth/captcha/verify',
  loginChallenge:
    import.meta.env.VITE_AUTH_LOGIN_CHALLENGE_PATH ?? '/auth/login/challenge',
  login: import.meta.env.VITE_AUTH_LOGIN_PATH ?? '/auth/login',
  refresh: import.meta.env.VITE_AUTH_REFRESH_PATH ?? '/auth/refresh',
  logout: import.meta.env.VITE_AUTH_LOGOUT_PATH ?? '/auth/logout',
  currentUser:
    import.meta.env.VITE_AUTH_CURRENT_USER_PATH ?? '/auth/current-user',
  passwordResetCode:
    import.meta.env.VITE_AUTH_PASSWORD_RESET_CODE_PATH ??
    '/auth/password-reset/code',
  passwordResetVerify:
    import.meta.env.VITE_AUTH_PASSWORD_RESET_VERIFY_PATH ??
    '/auth/password-reset/verify',
  passwordResetConfirm:
    import.meta.env.VITE_AUTH_PASSWORD_RESET_CONFIRM_PATH ??
    '/auth/password-reset/confirm',
} as const;

/** IAM API 路径配置。用于构建菜单树等权限中心请求端点。 */
export const iamApiPaths = {
  menusTree: import.meta.env.VITE_IAM_MENUS_TREE_PATH ?? '/iam/menus/tree',
} as const;

const authRequester = axios.create({
  baseURL: apiBaseURL,
});

/** 鉴权失败时将浏览器重定向到登录页。 */
function redirectToLogin() {
  if (typeof window === 'undefined') {
    return;
  }

  if (window.location.pathname === '/login') {
    return;
  }

  window.location.replace(
    getLoginRedirectUrl(
      window.location.pathname,
      window.location.search,
      window.location.hash,
    ),
  );
}

/** 封装鉴权流程的 HTTP 客户端实例。 */
export const httpClient = createHttpClient({
  authPaths: authApiPaths,
  baseURL: apiBaseURL,
  clearAuth: () => {
    useShellStore.getState().logout();
  },
  getTokens: () => useShellStore.getState().authTokens,
  onAuthFailure: redirectToLogin,
  refresh: async (refreshToken) => {
    const { data } = await authRequester.post<ApiResponse<RefreshTokenResult>>(
      authApiPaths.refresh,
      {
        refreshToken,
      } satisfies RefreshTokenPayload,
      {
        skipAuth: true,
      },
    );

    return unwrapApiResponse<RefreshTokenResult>(data).tokens;
  },
  setTokens: (tokens) => {
    useShellStore.getState().setAuthTokens(tokens);
  },
});

/**
 * 获取当前登录用户信息。
 * @returns 当前用户信息结果。
 * @throws 请求失败时抛出错误。
 */
export async function fetchCurrentUser() {
  const { data } = await httpClient.get<CurrentUserResult>(
    authApiPaths.currentUser,
  );
  return data;
}

/**
 * 获取登录凭证加密所需的短时效公钥挑战。
 * @returns 登录凭证公钥挑战。
 * @throws 请求失败时抛出错误。
 */
export async function fetchLoginCredentialChallenge() {
  const { data } = await authRequester.get<
    ApiResponse<LoginCredentialChallenge>
  >(authApiPaths.loginChallenge, {
    skipAuth: true,
  });
  return unwrapApiResponse<LoginCredentialChallenge>(data);
}

/**
 * 获取权限中心菜单树。
 * @returns 菜单节点列表。
 * @throws 请求失败时抛出错误。
 */
export async function fetchMenuTree() {
  const { data } = await httpClient.get<MenuNode[]>(iamApiPaths.menusTree);
  return data;
}

/**
 * 请求退出登录。
 * @param payload - 退出登录请求体（可选）。
 * @throws 请求失败时抛出错误。
 */
export async function requestLogout(payload?: LogoutPayload) {
  await httpClient.post<void>(authApiPaths.logout, payload);
}
