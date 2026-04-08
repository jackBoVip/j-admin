package com.jadmin.auth.domain.model;

import java.util.List;
import java.util.Locale;

/**
 * 表示认证子应用中的用户凭据与权限快照。
 */

public record AuthUser(
    String userId,
    String tenantId,
    String account,
    String displayName,
    String passwordHash,
    List<String> roles,
    List<String> permissions,
    long tokenVersion
) {

  public AuthUser {
    account = account.trim().toLowerCase(Locale.ROOT);
    roles = List.copyOf(roles);
    permissions = List.copyOf(permissions);
  }

  /**
   * 基于当前用户快照替换密码哈希。
   *
   * @param nextPasswordHash 新密码哈希
   * @return 新的用户快照
   */

  public AuthUser withPasswordHash(String nextPasswordHash) {
    return new AuthUser(userId, tenantId, account, displayName, nextPasswordHash, roles, permissions, tokenVersion);
  }

  /**
   * 基于当前用户快照递增令牌版本号。
   *
   * @return 新的用户快照
   */

  public AuthUser withIncrementedTokenVersion() {
    return new AuthUser(userId, tenantId, account, displayName, passwordHash, roles, permissions, tokenVersion + 1);
  }
}
