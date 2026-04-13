package com.jadmin.common.security;

import java.nio.charset.StandardCharsets;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;

/**
 * 提供 JWT 令牌签名与解码的基础构建能力。
 */

public final class JwtSecuritySupport {

  private JwtSecuritySupport() {
  }

  /**
   * 根据配置密钥构造 HMAC-SHA256 签名密钥。
   *
   * @param secret 原始密钥文本
   * @return HMAC 签名密钥
   */

  public static SecretKey hmacSecretKey(String secret) {
    if (secret == null || secret.isBlank()) {
      throw new IllegalArgumentException("JWT secret must not be blank.");
    }
    byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
    return new SecretKeySpec(keyBytes, "HmacSHA256");
  }

  /**
   * 根据安全配置创建 JWT 解码器。
   *
   * @param properties JWT 安全配置
   * @return JWT 解码器
   */

  public static JwtDecoder jwtDecoder(JwtSecurityProperties properties) {
    return NimbusJwtDecoder.withSecretKey(hmacSecretKey(properties.getSecret()))
        .macAlgorithm(MacAlgorithm.HS256)
        .build();
  }
}
