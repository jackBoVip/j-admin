package com.jadmin.common.security;

import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.core.convert.converter.Converter;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;

/**
 * 提供各子应用共享的 JWT 安全基础配置。
 */

@AutoConfiguration
@EnableConfigurationProperties(JwtSecurityProperties.class)
public class CommonSecurityConfiguration {

  @Bean
  @ConditionalOnMissingBean
  JwtDecoder jwtDecoder(JwtSecurityProperties properties) {
    return JwtSecuritySupport.jwtDecoder(properties);
  }

  @Bean
  @ConditionalOnMissingBean(name = "jwtAuthenticationConverter")
  Converter<Jwt, AbstractAuthenticationToken> jwtAuthenticationConverter() {
    return jwt -> new JwtAuthenticationToken(
        jwt,
        CurrentUser.fromJwt(jwt).permissions().stream()
            .map(permission -> new SimpleGrantedAuthority("PERM_" + permission))
            .toList(),
        jwt.getSubject()
    );
  }
}
