package com.jadmin.common.cache;

/**
 * 统一维护各子应用缓存键命名约定。
 */

public final class CacheKeys {

  private CacheKeys() {
  }

  /**
   * 生成 IAM 用户快照缓存键。
   *
   * @param tenantId 租户ID
   * @param userId 用户ID
   * @return IAM 用户缓存键
   */

  public static String iamUser(String tenantId, String userId) {
    return "iam:user:%s:%s".formatted(tenantId, userId);
  }

  /**
   * 生成 IAM 菜单树缓存键。
   *
   * @param tenantId 租户ID
   * @param userId 用户ID
   * @return IAM 菜单缓存键
   */

  public static String iamMenus(String tenantId, String userId) {
    return "iam:menus:%s:%s".formatted(tenantId, userId);
  }

  /**
   * 生成 IAM 权限集合缓存键。
   *
   * @param tenantId 租户ID
   * @param userId 用户ID
   * @return IAM 权限缓存键
   */

  public static String iamPermissions(String tenantId, String userId) {
    return "iam:perms:%s:%s".formatted(tenantId, userId);
  }

  /**
   * 生成 IAM 部门树缓存键。
   *
   * @param tenantId 租户ID
   * @return IAM 部门树缓存键
   */

  public static String iamDeptTree(String tenantId) {
    return "iam:dept-tree:%s".formatted(tenantId);
  }

  /**
   * 生成系统字典缓存键。
   *
   * @param tenantId 租户ID
   * @param dictType 字典类型
   * @return 系统字典缓存键
   */

  public static String systemDict(String tenantId, String dictType) {
    return "system:dict:%s:%s".formatted(tenantId, dictType);
  }

  /**
   * 生成验证码挑战缓存键。
   *
   * @param captchaId 验证码挑战ID
   * @return 验证码缓存键
   */

  public static String authCaptcha(String captchaId) {
    return "auth:captcha:%s".formatted(captchaId);
  }

  /**
   * 生成密码重置验证码缓存键。
   *
   * @param tenantId 租户ID
   * @param account 账号
   * @return 密码重置验证码缓存键
   */

  public static String authResetCode(String tenantId, String account) {
    return "auth:reset-code:%s:%s".formatted(tenantId, account);
  }

  /**
   * 生成登录失败计数缓存键。
   *
   * @param tenantId 租户ID
   * @param account 账号
   * @return 登录失败计数缓存键
   */

  public static String authLoginFail(String tenantId, String account) {
    return "auth:login-fail:%s:%s".formatted(tenantId, account);
  }

  /**
   * 生成已吊销会话缓存键。
   *
   * @param sessionId 会话ID
   * @return 已吊销会话缓存键
   */

  public static String authRevokedSession(String sessionId) {
    return "auth:revoked:session:%s".formatted(sessionId);
  }

  /**
   * 生成刷新令牌缓存键。
   *
   * @param refreshToken 刷新令牌
   * @return 刷新令牌缓存键
   */

  public static String authRefreshToken(String refreshToken) {
    return "auth:refresh:%s".formatted(refreshToken);
  }

  /**
   * 生成缓存重建互斥锁键。
   *
   * @param key 原始缓存键
   * @return 锁键
   */

  public static String lock(String key) {
    return key + ":lock";
  }
}
