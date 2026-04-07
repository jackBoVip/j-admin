package com.jadmin.auth.domain.model;

import java.util.List;
import java.util.Locale;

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

  public AuthUser withPasswordHash(String nextPasswordHash) {
    return new AuthUser(userId, tenantId, account, displayName, nextPasswordHash, roles, permissions, tokenVersion);
  }

  public AuthUser withIncrementedTokenVersion() {
    return new AuthUser(userId, tenantId, account, displayName, passwordHash, roles, permissions, tokenVersion + 1);
  }
}
