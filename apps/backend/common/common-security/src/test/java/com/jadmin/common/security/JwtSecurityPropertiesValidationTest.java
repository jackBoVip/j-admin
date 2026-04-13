package com.jadmin.common.security;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThatNoException;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtSecurityPropertiesValidationTest {

  @Test
  void rejectsMissingSecret() {
    JwtSecurityProperties properties = new JwtSecurityProperties();
    properties.setSecret(" ");

    assertThatThrownBy(properties::afterPropertiesSet)
        .isInstanceOf(IllegalStateException.class)
        .hasMessageContaining("must be configured explicitly");
  }

  @Test
  void rejectsWeakPlaceholderSecret() {
    JwtSecurityProperties properties = new JwtSecurityProperties();
    properties.setSecret("j-admin-dev-secret-key-j-admin-dev-secret-key");

    assertThatThrownBy(properties::afterPropertiesSet)
        .isInstanceOf(IllegalStateException.class)
        .hasMessageContaining("must not use placeholder");
  }

  @Test
  void acceptsStrongSecret() {
    JwtSecurityProperties properties = new JwtSecurityProperties();
    properties.setSecret("prod-jwt-secret-key-0123456789abcdef");

    assertThatNoException().isThrownBy(properties::afterPropertiesSet);
  }
}
