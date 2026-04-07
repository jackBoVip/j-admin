import type {
  AuthProvider,
  AuthSession,
  AuthTokens,
  CaptchaChallenge,
  CaptchaVerifyPayload,
  CaptchaVerifyResult,
  LoginPayload,
  LoginResult,
  LogoutPayload,
  PasswordResetCodeResult,
  PasswordResetPayload,
  PasswordResetResult,
  PasswordResetVerifyPayload,
  PasswordResetVerifyResult,
  RefreshTokenPayload,
  RefreshTokenResult,
  UserStub,
} from '@j-admin/contracts';

import { authApiPaths, httpClient } from '@/services/http-client';

export class AuthServiceError extends Error {
  code: string;

  constructor(code: string) {
    super(code);
    this.name = 'AuthServiceError';
    this.code = code;
  }
}

function isHttpError(error: unknown): error is {
  response?: {
    data?: unknown;
    status?: number;
  };
} {
  return typeof error === 'object' && error !== null && 'response' in error;
}

export function resolveAuthErrorCode(error: unknown) {
  if (isHttpError(error)) {
    const responsePayload =
      typeof error.response?.data === 'object' && error.response?.data
        ? error.response.data
        : undefined;
    const responseCode =
      responsePayload &&
      'code' in responsePayload &&
      typeof responsePayload.code === 'string'
        ? responsePayload.code
        : undefined;
    const responseMessage =
      responsePayload &&
      'message' in responsePayload &&
      typeof responsePayload.message === 'string'
        ? responsePayload.message
        : undefined;

    const codeMap: Record<string, string> = {
      A0001: 'invalidCredentials',
      A0002: 'requestFailed',
      A0004: 'accountLocked',
      A0005: 'captchaPending',
    };

    if (responseCode && codeMap[responseCode]) {
      return codeMap[responseCode];
    }

    if (responseMessage) {
      return responseMessage;
    }

    if (error.response?.status === 404) {
      return 'accountNotFound';
    }

    if ([400, 401, 403].includes(error.response?.status ?? 0)) {
      return 'invalidCredentials';
    }

    return 'requestFailed';
  }

  return error instanceof AuthServiceError ? error.code : 'invalidCredentials';
}

export async function requestCaptchaChallenge() {
  const { data } = await httpClient.post<CaptchaChallenge>(
    authApiPaths.captchaChallenge,
    undefined,
    { skipAuth: true },
  );
  return data;
}

export async function verifyCaptchaChallenge(
  challengeId: string,
  value: number,
) {
  const { data } = await httpClient.post<CaptchaVerifyResult>(
    authApiPaths.captchaVerify,
    {
      challengeId,
      value,
    } satisfies CaptchaVerifyPayload,
    {
      skipAuth: true,
    },
  );
  return data;
}

export async function loginWithPassword(
  payload: LoginPayload,
): Promise<LoginResult> {
  const { data } = await httpClient.post<LoginResult>(
    authApiPaths.login,
    payload,
    {
      skipAuth: true,
    },
  );

  return data;
}

export async function refreshAuthToken(
  payload: RefreshTokenPayload,
): Promise<RefreshTokenResult> {
  const { data } = await httpClient.post<RefreshTokenResult>(
    authApiPaths.refresh,
    payload,
    {
      skipAuth: true,
    },
  );

  return data;
}

export async function beginProviderLogin(
  provider: Exclude<AuthProvider, 'password'>,
) {
  return {
    provider,
    qrValue: `j-admin://${provider}/ticket/provider-demo`,
  };
}

export async function completeProviderLogin(
  provider: Exclude<AuthProvider, 'password'>,
): Promise<LoginResult> {
  const issuedAt = Date.now();
  const user: UserStub = {
    id: 'demo-admin',
    name: 'Demo Admin',
    roles: ['admin'],
  };
  const session: AuthSession = {
    account: 'demo-admin',
    provider,
    user,
    permissions: [
      'app:j-mf03110-user-center:view',
      'app:j-mf04110-order-center:view',
      'app:j-mf01110-system-admin:view',
    ],
    authenticatedAt: new Date(issuedAt).toISOString(),
    tenantId: 'tenant-default',
    userId: 'user-demo-admin',
    sessionId: `provider-${provider}-${issuedAt}`,
    displayName: user.name,
  };
  const tokens: AuthTokens = {
    accessToken: `mock-access-${provider}-${issuedAt}`,
    refreshToken: `mock-refresh-${provider}-${issuedAt}`,
    tokenType: 'Bearer',
    expiresAt: new Date(issuedAt + 15 * 60_000).toISOString(),
  };

  return {
    session,
    tokens,
  };
}

export async function sendPasswordResetCode(account: string) {
  const { data } = await httpClient.post<PasswordResetCodeResult>(
    authApiPaths.passwordResetCode,
    { account },
    { skipAuth: true },
  );
  return data;
}

export async function verifyPasswordResetCode(account: string, code: string) {
  const { data } = await httpClient.post<PasswordResetVerifyResult>(
    authApiPaths.passwordResetVerify,
    {
      account,
      code,
    } satisfies PasswordResetVerifyPayload,
    { skipAuth: true },
  );
  return data;
}

export async function resetPassword(
  payload: PasswordResetPayload,
): Promise<PasswordResetResult> {
  const { data } = await httpClient.post<PasswordResetResult>(
    authApiPaths.passwordResetConfirm,
    payload,
    { skipAuth: true },
  );
  return data;
}

export async function logoutCurrentSession(payload?: LogoutPayload) {
  await httpClient.post<void>(authApiPaths.logout, payload);
}

export function getDemoAuthHint() {
  return {
    account: 'demo-admin',
    password: 'Admin@12345',
    phone: '13800000000',
    code: '246810',
  };
}
