package com.jadmin.common.security;

import java.util.List;
import java.util.Objects;
import org.springframework.security.oauth2.jwt.Jwt;

public record CurrentUser(
    String userId,
    String account,
    String username,
    String displayName,
    String tenantId,
    String sessionId,
    List<String> roles,
    List<String> permissions
) {

  public CurrentUser {
    roles = List.copyOf(roles);
    permissions = List.copyOf(permissions);
  }

  @SuppressWarnings("unchecked")
  public static CurrentUser fromJwt(Jwt jwt) {
    List<?> rolesClaim = (List<?>) Objects.requireNonNullElse(jwt.getClaim(JwtClaimNames.ROLES), List.of());
    List<?> permissionsClaim = (List<?>) Objects.requireNonNullElse(jwt.getClaim(JwtClaimNames.PERMISSIONS), List.of());
    List<String> roles = rolesClaim.stream().map(String::valueOf).toList();
    List<String> permissions = permissionsClaim.stream().map(String::valueOf).toList();

    return new CurrentUser(
        jwt.getSubject(),
        jwt.getClaimAsString(JwtClaimNames.ACCOUNT),
        jwt.getClaimAsString(JwtClaimNames.USERNAME),
        jwt.getClaimAsString(JwtClaimNames.DISPLAY_NAME),
        jwt.getClaimAsString(JwtClaimNames.TENANT_ID),
        jwt.getClaimAsString(JwtClaimNames.SESSION_ID),
        roles,
        permissions
    );
  }
}
