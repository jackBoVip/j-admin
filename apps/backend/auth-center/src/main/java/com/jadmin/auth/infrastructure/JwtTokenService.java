package com.jadmin.auth.infrastructure;

import com.jadmin.auth.interfaces.dto.AuthDtos.AuthSession;
import com.jadmin.auth.interfaces.dto.AuthDtos.AuthTokens;
import com.jadmin.common.security.JwtClaimNames;
import com.jadmin.common.security.JwtSecurityProperties;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.stereotype.Component;

/**
 * 负责认证子应用访问令牌与刷新令牌的签发策略。
 */

@Component
public class JwtTokenService {

  private final JwtEncoder jwtEncoder;
  private final JwsHeader jwsHeader;
  private final JwtSecurityProperties jwtSecurityProperties;

  public JwtTokenService(
      JwtEncoder jwtEncoder,
      JwsHeader jwsHeader,
      JwtSecurityProperties jwtSecurityProperties
  ) {
    this.jwtEncoder = jwtEncoder;
    this.jwsHeader = jwsHeader;
    this.jwtSecurityProperties = jwtSecurityProperties;
  }

  /**
   * 基于会话快照签发访问令牌与刷新令牌。
   *
   * @param session 认证会话
   * @param tokenVersion 令牌版本号
   * @return 新签发的令牌集合
   */

  public AuthTokens issueTokens(AuthSession session, long tokenVersion) {
    Instant issuedAt = Instant.now();
    Instant expiresAt = issuedAt.plus(jwtSecurityProperties.getAccessTokenTtlMinutes(), ChronoUnit.MINUTES);

    JwtClaimsSet claims = JwtClaimsSet.builder()
        .issuer(jwtSecurityProperties.getIssuer())
        .issuedAt(issuedAt)
        .expiresAt(expiresAt)
        .subject(session.userId())
        .claim(JwtClaimNames.ACCOUNT, session.account())
        .claim(JwtClaimNames.USERNAME, session.account())
        .claim(JwtClaimNames.DISPLAY_NAME, session.displayName())
        .claim(JwtClaimNames.TENANT_ID, session.tenantId())
        .claim(JwtClaimNames.SESSION_ID, session.sessionId())
        .claim(JwtClaimNames.ROLES, session.user().roles())
        .claim(JwtClaimNames.PERMISSIONS, session.permissions())
        .claim(JwtClaimNames.TOKEN_VERSION, tokenVersion)
        .id("jti-" + UUID.randomUUID())
        .build();

    String accessToken = jwtEncoder.encode(JwtEncoderParameters.from(jwsHeader, claims)).getTokenValue();
    return new AuthTokens(
        accessToken,
        "refresh-" + UUID.randomUUID(),
        "Bearer",
        expiresAt.toString()
    );
  }

  /**
   * 返回刷新令牌有效期。
   *
   * @return 刷新令牌有效期
   */

  public Duration refreshTokenTtl() {
    return Duration.ofDays(jwtSecurityProperties.getRefreshTokenTtlDays());
  }
}
