import axios from 'axios';

import type {
  ApiResponse,
  CurrentUserResult,
  LogoutPayload,
  MenuNode,
  RefreshTokenPayload,
  RefreshTokenResult,
} from '@j-admin/contracts';
import { createHttpClient, unwrapApiResponse } from '@j-admin/http';
import { useShellStore } from '@j-admin/store';

import { getLoginRedirectUrl } from '@/utils/auth-routing';

const apiBaseURL = import.meta.env.VITE_API_BASE_URL?.trim() || undefined;

export const authApiPaths = {
  captchaChallenge:
    import.meta.env.VITE_AUTH_CAPTCHA_CHALLENGE_PATH ??
    '/auth/captcha/challenge',
  captchaVerify:
    import.meta.env.VITE_AUTH_CAPTCHA_VERIFY_PATH ?? '/auth/captcha/verify',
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

export const iamApiPaths = {
  menusTree: import.meta.env.VITE_IAM_MENUS_TREE_PATH ?? '/iam/menus/tree',
} as const;

const authRequester = axios.create({
  baseURL: apiBaseURL,
});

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

export async function fetchCurrentUser() {
  const { data } = await httpClient.get<CurrentUserResult>(
    authApiPaths.currentUser,
  );
  return data;
}

export async function fetchMenuTree() {
  const { data } = await httpClient.get<MenuNode[]>(iamApiPaths.menusTree);
  return data;
}

export async function requestLogout(payload?: LogoutPayload) {
  await httpClient.post<void>(authApiPaths.logout, payload);
}
