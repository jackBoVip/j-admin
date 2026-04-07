package com.jadmin.common.security;

import java.nio.charset.StandardCharsets;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;

public final class JwtSecuritySupport {

  private JwtSecuritySupport() {
  }

  public static SecretKey hmacSecretKey(String secret) {
    byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);
    return new SecretKeySpec(keyBytes, "HmacSHA256");
  }

  public static JwtDecoder jwtDecoder(JwtSecurityProperties properties) {
    return NimbusJwtDecoder.withSecretKey(hmacSecretKey(properties.getSecret()))
        .macAlgorithm(MacAlgorithm.HS256)
        .build();
  }
}
