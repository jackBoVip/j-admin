export function normalizeRedirectTarget(redirect: string | null | undefined) {
  if (!redirect || !redirect.startsWith('/')) {
    return '/dashboard';
  }

  if (redirect.startsWith('//') || redirect.startsWith('/login')) {
    return '/dashboard';
  }

  return redirect;
}

export function getLoginRedirectUrl(pathname: string, search = '', hash = '') {
  const target = `${pathname}${search}${hash}`;
  return `/login?redirect=${encodeURIComponent(target)}`;
}
