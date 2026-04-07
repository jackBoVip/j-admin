package com.jadmin.common.cache;

public final class CacheKeys {

  private CacheKeys() {
  }

  public static String iamUser(String tenantId, String userId) {
    return "iam:user:%s:%s".formatted(tenantId, userId);
  }

  public static String iamMenus(String tenantId, String userId) {
    return "iam:menus:%s:%s".formatted(tenantId, userId);
  }

  public static String iamPermissions(String tenantId, String userId) {
    return "iam:perms:%s:%s".formatted(tenantId, userId);
  }

  public static String iamDeptTree(String tenantId) {
    return "iam:dept-tree:%s".formatted(tenantId);
  }

  public static String systemDict(String tenantId, String dictType) {
    return "system:dict:%s:%s".formatted(tenantId, dictType);
  }

  public static String authCaptcha(String captchaId) {
    return "auth:captcha:%s".formatted(captchaId);
  }

  public static String authResetCode(String tenantId, String account) {
    return "auth:reset-code:%s:%s".formatted(tenantId, account);
  }

  public static String authLoginFail(String tenantId, String account) {
    return "auth:login-fail:%s:%s".formatted(tenantId, account);
  }

  public static String authRevokedSession(String sessionId) {
    return "auth:revoked:session:%s".formatted(sessionId);
  }

  public static String authRefreshToken(String refreshToken) {
    return "auth:refresh:%s".formatted(refreshToken);
  }

  public static String lock(String key) {
    return key + ":lock";
  }
}
