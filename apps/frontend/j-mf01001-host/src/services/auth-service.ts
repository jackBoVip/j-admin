/**
 * @file 鉴权服务封装。提供验证码获取/校验、登录、刷新 token、退出登录与密码重置等能力。
 */
import type {
  AuthProvider,
  AuthSession,
  AuthTokens,
  CaptchaChallenge,
  CaptchaVerifyPayload,
  CaptchaVerifyResult,
  LoginCredentialChallenge,
  LoginCredentialEnvelope,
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
import { actionRegistry, routeRegistry } from '@j-admin/router';

import {
  authApiPaths,
  fetchLoginCredentialChallenge,
  httpClient,
} from '@/services/http-client';

/**
 * 鉴权服务错误类型。
 * @param code - 错误码标识。
 */
export class AuthServiceError extends Error {
  code: string;

  constructor(code: string) {
    super(code);
    this.name = 'AuthServiceError';
    this.code = code;
  }
}

const COMMON_VALIDATION_ERROR_CODE = 'COMMON-4000';
const COMMON_UNEXPECTED_ERROR_CODE = 'COMMON-5000';

function isHttpError(error: unknown): error is {
  response?: {
    data?: unknown;
    status?: number;
  };
} {
  return typeof error === 'object' && error !== null && 'response' in error;
}

/**
 * 将服务端/网络错误解析为前端错误码。
 * @param error - 捕获到的错误对象。
 * @returns 前端可识别的错误码标识。
 */
export function resolveApiErrorCode(error: unknown) {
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
    if (responseCode) {
      return responseCode;
    }

    if (
      (error.response?.status ?? 0) >= 400 &&
      (error.response?.status ?? 0) < 500
    ) {
      return COMMON_VALIDATION_ERROR_CODE;
    }

    return COMMON_UNEXPECTED_ERROR_CODE;
  }

  return error instanceof AuthServiceError
    ? error.code
    : COMMON_UNEXPECTED_ERROR_CODE;
}

const providerSessionPermissions = [
  ...new Set([
    ...routeRegistry.flatMap((route) => route.auth ?? []),
    ...actionRegistry.map((action) => action.permission),
  ]),
];

/**
 * 请求验证码挑战（用于滑块验证）。
 * @returns 验证挑战信息。
 * @throws 请求失败时抛出错误。
 */
export async function requestCaptchaChallenge() {
  const { data } = await httpClient.post<CaptchaChallenge>(
    authApiPaths.captchaChallenge,
    undefined,
    { skipAuth: true },
  );
  return data;
}

/**
 * 校验滑块验证码。
 * @param challengeId - 验证挑战 ID。
 * @param value - 滑块完成后的数值偏移。
 * @returns 验证结果。
 * @throws 请求失败时抛出错误。
 */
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

/**
 * 使用账号密码发起登录请求。
 * @param payload - 登录请求体。
 * @returns 登录结果。
 * @throws 请求失败时抛出错误。
 */
export async function loginWithPassword(
  payload: LoginPayload,
): Promise<LoginResult> {
  const requestPayload = await buildEncryptedLoginPayload(payload);
  const { data } = await httpClient.post<LoginResult>(
    authApiPaths.login,
    requestPayload,
    {
      skipAuth: true,
    },
  );

  return data;
}

function resolveBrowserCrypto() {
  const browserCrypto = globalThis.crypto;
  if (!browserCrypto?.subtle) {
    throw new AuthServiceError(COMMON_UNEXPECTED_ERROR_CODE);
  }
  return browserCrypto;
}

function encodeBase64(bytes: ArrayBuffer | Uint8Array) {
  const buffer = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = '';
  const chunkSize = 0x8000;

  for (let index = 0; index < buffer.length; index += chunkSize) {
    binary += String.fromCharCode(...buffer.subarray(index, index + chunkSize));
  }

  return globalThis.btoa(binary);
}

function decodeBase64(value: string) {
  const binary = globalThis.atob(value);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

async function importLoginPublicKey(challenge: LoginCredentialChallenge) {
  return resolveBrowserCrypto().subtle.importKey(
    'spki',
    decodeBase64(challenge.publicKey),
    {
      name: 'RSA-OAEP',
      hash: 'SHA-256',
    },
    false,
    ['encrypt'],
  );
}

async function encryptLoginCredentialEnvelope(
  payload: LoginPayload,
  challenge: LoginCredentialChallenge,
): Promise<LoginCredentialEnvelope> {
  const browserCrypto = resolveBrowserCrypto();
  const publicKey = await importLoginPublicKey(challenge);
  const aesKey = await browserCrypto.subtle.generateKey(
    {
      name: 'AES-GCM',
      length: 256,
    },
    true,
    ['encrypt'],
  );
  const iv = browserCrypto.getRandomValues(new Uint8Array(12));
  const rawAesKey = await browserCrypto.subtle.exportKey('raw', aesKey);
  const encryptedKey = await browserCrypto.subtle.encrypt(
    { name: 'RSA-OAEP' },
    publicKey,
    rawAesKey,
  );
  const credentialPayload = {
    account: payload.account,
    password: payload.password,
    captchaId: payload.captchaId,
    provider: payload.provider,
  };
  const ciphertext = await browserCrypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv,
    },
    aesKey,
    new TextEncoder().encode(JSON.stringify(credentialPayload)),
  );

  return {
    encryptedKey: encodeBase64(encryptedKey),
    iv: encodeBase64(iv),
    ciphertext: encodeBase64(ciphertext),
  };
}

async function buildEncryptedLoginPayload(payload: LoginPayload) {
  if (!payload.password || !payload.captchaId) {
    throw new AuthServiceError(COMMON_VALIDATION_ERROR_CODE);
  }

  const challenge = await fetchLoginCredentialChallenge();
  const credentialEnvelope = await encryptLoginCredentialEnvelope(
    payload,
    challenge,
  );

  return {
    account: '',
    provider: payload.provider,
    captchaId: payload.captchaId,
    credentialKeyId: challenge.keyId,
    credentialEnvelope,
  } satisfies LoginPayload;
}

/**
 * 刷新鉴权令牌。
 * @param payload - 刷新令牌请求体。
 * @returns 刷新后的令牌结果。
 * @throws 请求失败时抛出错误。
 */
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

/**
 * 开始第三方提供方登录（返回二维码/票据信息）。
 * @param provider - 第三方登录提供方（不包含 password）。
 * @returns 用于展示的二维码值与提供方标识。
 */
export async function beginProviderLogin(
  provider: Exclude<AuthProvider, 'password'>,
) {
  return {
    provider,
    qrValue: `j-admin://${provider}/ticket/provider-demo`,
  };
}

/**
 * 完成第三方提供方登录（返回登录会话与令牌）。
 * @param provider - 第三方登录提供方（不包含 password）。
 * @returns 登录结果。
 */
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
    permissions: providerSessionPermissions,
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

/**
 * 发送密码重置验证码。
 * @param account - 需要重置密码的账号。
 * @returns 重置码发送结果。
 * @throws 请求失败时抛出错误。
 */
export async function sendPasswordResetCode(account: string) {
  const { data } = await httpClient.post<PasswordResetCodeResult>(
    authApiPaths.passwordResetCode,
    { account },
    { skipAuth: true },
  );
  return data;
}

/**
 * 校验密码重置验证码。
 * @param account - 需要重置密码的账号。
 * @param code - 收到的验证码。
 * @returns 验证结果。
 * @throws 请求失败时抛出错误。
 */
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

/**
 * 重置密码。
 * @param payload - 密码重置请求体。
 * @returns 重置结果。
 * @throws 请求失败时抛出错误。
 */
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

/**
 * 退出当前会话。
 * @param payload - 退出登录请求体（可选）。
 * @throws 请求失败时抛出错误。
 */
export async function logoutCurrentSession(payload?: LogoutPayload) {
  await httpClient.post<void>(authApiPaths.logout, payload);
}

/**
 * 生成演示登录提示信息。
 * @returns 演示账号信息：`{ account, password, phone, code }`。
 */
export function getDemoAuthHint() {
  return {
    account: 'demo-admin',
    password: 'Admin@12345',
    phone: '13800000000',
    code: '246810',
  };
}
