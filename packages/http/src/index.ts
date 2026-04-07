import axios, {
  AxiosError,
  AxiosHeaders,
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';

import type { ApiResponse, AuthTokens } from '@j-admin/contracts';

declare module 'axios' {
  interface AxiosRequestConfig {
    skipAuth?: boolean;
    _retry?: boolean;
    skipResponseEnvelope?: boolean;
  }

  interface InternalAxiosRequestConfig {
    skipAuth?: boolean;
    _retry?: boolean;
    skipResponseEnvelope?: boolean;
  }
}

export interface CreateHttpClientOptions {
  authPaths: {
    login: string;
    refresh: string;
  };
  baseURL?: string;
  clearAuth: () => void;
  getTokens: () => AuthTokens | undefined;
  onAuthFailure?: () => void;
  refresh: (refreshToken: string) => Promise<AuthTokens>;
  setTokens: (tokens: AuthTokens) => void;
  shouldRefresh?: (error: AxiosError) => boolean;
}

function normalizePathname(path: string) {
  try {
    const pathname = new URL(path, 'http://localhost').pathname;
    return pathname !== '/' && pathname.endsWith('/')
      ? pathname.slice(0, -1)
      : pathname;
  } catch {
    return path;
  }
}

function resolveRequestPathname(
  config: Pick<AxiosRequestConfig, 'url' | 'baseURL'>,
  fallbackBaseURL?: string,
) {
  if (!config.url) {
    return '';
  }

  try {
    return normalizePathname(
      new URL(
        config.url,
        config.baseURL ?? fallbackBaseURL ?? 'http://localhost',
      ).pathname,
    );
  } catch {
    return normalizePathname(config.url);
  }
}

function buildAuthorizationValue(tokens: AuthTokens) {
  return `${tokens.tokenType || 'Bearer'} ${tokens.accessToken}`;
}

function isApiResponseEnvelope<T>(payload: unknown): payload is ApiResponse<T> {
  return (
    typeof payload === 'object' &&
    payload !== null &&
    'code' in payload &&
    'message' in payload &&
    'data' in payload
  );
}

export function unwrapApiResponse<T>(payload: unknown): T {
  return isApiResponseEnvelope<T>(payload) ? payload.data : (payload as T);
}

export function createHttpClient({
  authPaths,
  baseURL,
  clearAuth,
  getTokens,
  onAuthFailure,
  refresh,
  setTokens,
  shouldRefresh = (error) => error.response?.status === 401,
}: CreateHttpClientOptions) {
  const instance = axios.create({ baseURL });
  const loginPath = normalizePathname(authPaths.login);
  const refreshPath = normalizePathname(authPaths.refresh);
  let refreshPromise: Promise<AuthTokens> | undefined;

  function isAuthExemptRequest(
    config: Pick<AxiosRequestConfig, 'url' | 'baseURL' | 'skipAuth'>,
  ) {
    if (config.skipAuth) {
      return true;
    }

    const pathname = resolveRequestPathname(config, instance.defaults.baseURL);
    return pathname === loginPath || pathname === refreshPath;
  }

  function failAuth() {
    clearAuth();
    onAuthFailure?.();
  }

  async function refreshTokens() {
    const currentTokens = getTokens();

    if (!currentTokens?.refreshToken) {
      failAuth();
      throw new Error('Missing refresh token');
    }

    if (!refreshPromise) {
      refreshPromise = refresh(currentTokens.refreshToken)
        .then((nextTokens) => {
          setTokens(nextTokens);
          return nextTokens;
        })
        .catch((error) => {
          failAuth();
          throw error;
        })
        .finally(() => {
          refreshPromise = undefined;
        });
    }

    return refreshPromise;
  }

  instance.interceptors.request.use((config) => {
    if (isAuthExemptRequest(config)) {
      return config;
    }

    const tokens = getTokens();

    if (!tokens?.accessToken) {
      return config;
    }

    const headers = AxiosHeaders.from(config.headers);
    headers.set('Authorization', buildAuthorizationValue(tokens));

    return {
      ...config,
      headers,
    };
  });

  instance.interceptors.response.use(
    (response) => {
      if (response.config.skipResponseEnvelope) {
        return response;
      }

      if (isApiResponseEnvelope(response.data)) {
        return {
          ...response,
          data: response.data.data,
        };
      }

      return response;
    },
    async (error: AxiosError) => {
      const config = error.config as InternalAxiosRequestConfig | undefined;

      if (
        !config ||
        config._retry ||
        isAuthExemptRequest(config) ||
        !shouldRefresh(error)
      ) {
        return Promise.reject(error);
      }

      try {
        const nextTokens = await refreshTokens();
        const headers = AxiosHeaders.from(config.headers);

        headers.set('Authorization', buildAuthorizationValue(nextTokens));

        return instance.request({
          ...config,
          _retry: true,
          headers,
        }) as Promise<AxiosResponse>;
      } catch (refreshError) {
        return Promise.reject(refreshError);
      }
    },
  );

  return instance as AxiosInstance;
}
