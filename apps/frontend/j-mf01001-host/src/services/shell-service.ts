/**
 * @file 宿主侧上下文加载服务。用于获取会话信息与菜单树。
 */
import { fetchCurrentUser, fetchMenuTree } from '@/services/http-client';

/**
 * 加载宿主所需的初始上下文。
 * @returns 会话信息与菜单树：`{ session, menus }`。
 * @throws 请求失败时抛出错误。
 */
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
