package com.jadmin.common.security;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.Set;
import org.springframework.beans.factory.InitializingBean;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

/**
 * 定义 JWT 令牌签发与校验的基座配置。
 */

@ConfigurationProperties(prefix = "jadmin.security.jwt")
@Validated
public class JwtSecurityProperties implements InitializingBean {

  private static final Set<String> DISALLOWED_SECRETS = Set.of(
      "j-admin-dev-secret-key-j-admin-dev-secret-key",
      "change-me-change-me-change-me-change-me",
      "change-me",
      "changeme",
      "secret",
      "jadmin"
  );

  @NotBlank
  private String issuer = "j-admin";

  @NotBlank
  @Size(min = 32)
  private String secret;

  @Min(1)
  private long accessTokenTtlMinutes = 15;

  @Min(1)
  private long refreshTokenTtlDays = 7;

  /**
   * 返回 JWT 签发方标识。
   *
   * @return 签发方标识
   */

  public String getIssuer() {
    return issuer;
  }

  /**
   * 设置 JWT 签发方标识。
   *
   * @param issuer 签发方标识
   */

  public void setIssuer(String issuer) {
    this.issuer = issuer;
  }

  /**
   * 返回 JWT 对称签名密钥。
   *
   * @return 对称签名密钥
   */

  public String getSecret() {
    return secret;
  }

  /**
   * 设置 JWT 对称签名密钥。
   *
   * @param secret 对称签名密钥
   */

  public void setSecret(String secret) {
    this.secret = secret == null ? null : secret.trim();
  }

  /**
   * 返回访问令牌有效期（分钟）。
   *
   * @return 访问令牌有效期（分钟）
   */

  public long getAccessTokenTtlMinutes() {
    return accessTokenTtlMinutes;
  }

  /**
   * 设置访问令牌有效期（分钟）。
   *
   * @param accessTokenTtlMinutes 访问令牌有效期（分钟）
   */

  public void setAccessTokenTtlMinutes(long accessTokenTtlMinutes) {
    this.accessTokenTtlMinutes = accessTokenTtlMinutes;
  }

  /**
   * 返回刷新令牌有效期（天）。
   *
   * @return 刷新令牌有效期（天）
   */

  public long getRefreshTokenTtlDays() {
    return refreshTokenTtlDays;
  }

  /**
   * 设置刷新令牌有效期（天）。
   *
   * @param refreshTokenTtlDays 刷新令牌有效期（天）
   */

  public void setRefreshTokenTtlDays(long refreshTokenTtlDays) {
    this.refreshTokenTtlDays = refreshTokenTtlDays;
  }

  @Override
  public void afterPropertiesSet() {
    if (secret == null || secret.isBlank()) {
      throw new IllegalStateException("jadmin.security.jwt.secret must be configured explicitly.");
    }
    if (DISALLOWED_SECRETS.contains(secret)) {
      throw new IllegalStateException("jadmin.security.jwt.secret must not use placeholder or weak example values.");
    }
  }
}
