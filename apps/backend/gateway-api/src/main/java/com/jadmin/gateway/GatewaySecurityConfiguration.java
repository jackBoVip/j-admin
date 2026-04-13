package com.jadmin.gateway;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.web.server.SecurityWebFilterChain;

/**
 * 配置网关子应用的安全过滤链策略。
 */

@Configuration
public class GatewaySecurityConfiguration {

  @Bean
  SecurityWebFilterChain gatewaySecurityWebFilterChain(ServerHttpSecurity http) {
    return http
        .csrf(ServerHttpSecurity.CsrfSpec::disable)
        .cors(Customizer.withDefaults())
        .authorizeExchange(authorize -> authorize
            .pathMatchers(HttpMethod.OPTIONS, "/**").permitAll()
            .pathMatchers(
                "/actuator/health",
                "/swagger-ui.html",
                "/swagger-ui/**",
                "/v3/api-docs/**",
                "/auth/login",
                "/auth/login/challenge",
                "/auth/refresh",
                "/auth/captcha/**",
                "/auth/password-reset/**"
            ).permitAll()
            .anyExchange().authenticated()
        )
        .oauth2ResourceServer(oauth2 -> oauth2.jwt(Customizer.withDefaults()))
        .build();
  }
}
