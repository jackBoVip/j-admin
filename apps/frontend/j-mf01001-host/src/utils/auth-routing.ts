/**
 * @file 鉴权跳转路由工具。用于规范化登录后的 redirect 目标。
 */
export function normalizeRedirectTarget(redirect: string | null | undefined) {
  /**
   * 将 `redirect` 归一化到应用内部的安全页面路径。
   * - 为空或非 `/` 开头：回退到 `/dashboard`
   * - 指向登录页或双斜杠：同样回退
   */
  if (!redirect || !redirect.startsWith('/')) {
    return '/dashboard';
  }

  if (redirect.startsWith('//') || redirect.startsWith('/login')) {
    return '/dashboard';
  }

  return redirect;
}

/**
 * 获取登录页携带 `redirect` 参数的目标 URL。
 * @param pathname - 当前访问路径。
 * @param search - 查询字符串（不含 `?`）。
 * @param hash - 哈希片段（不含 `#`）。
 * @returns 登录页 URL（形如 `/login?redirect=...`）。
 */
export function getLoginRedirectUrl(pathname: string, search = '', hash = '') {
  const target = `${pathname}${search}${hash}`;
  return `/login?redirect=${encodeURIComponent(target)}`;
}
