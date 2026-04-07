import { fetchCurrentUser, fetchMenuTree } from '@/services/http-client';

export async function loadShellContext() {
  const [currentUser, menus] = await Promise.all([
    fetchCurrentUser(),
    fetchMenuTree(),
  ]);

  return {
    session: currentUser.session,
    menus,
  };
}
