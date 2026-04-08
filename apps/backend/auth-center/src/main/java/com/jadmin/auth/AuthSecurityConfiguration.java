package com.jadmin.auth;

import com.jadmin.common.security.CommonSecurityConfiguration;
import javax.crypto.SecretKey;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import com.jadmin.common.security.JwtSecurityProperties;
import com.jadmin.common.security.JwtSecuritySupport;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.security.web.SecurityFilterChain;

/**
 * 认证中心子应用的安全过滤链与令牌签发配置。
 */

@Configuration
@Import(CommonSecurityConfiguration.class)
public class AuthSecurityConfiguration {

  @Bean
  SecurityFilterChain authSecurityFilterChain(HttpSecurity http) throws Exception {
    http.csrf(csrf -> csrf.disable())
        .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(authorize -> authorize
            .requestMatchers(
                org.springframework.http.HttpMethod.OPTIONS,
                "/**"
            ).permitAll()
            .requestMatchers(
                "/actuator/health",
                "/auth/login",
                "/auth/refresh",
                "/auth/captcha/**",
                "/auth/password-reset/**"
            ).permitAll()
            .anyRequest().authenticated()
        )
        .oauth2ResourceServer(oauth2 -> oauth2.jwt(Customizer.withDefaults()));

    return http.build();
  }

  @Bean
  PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
  }

  @Bean
  JwtEncoder jwtEncoder(JwtSecurityProperties properties) {
    SecretKey secretKey = JwtSecuritySupport.hmacSecretKey(properties.getSecret());
    return new NimbusJwtEncoder(new ImmutableSecret<>(secretKey));
  }

  @Bean
  JwsHeader jwsHeader() {
    return JwsHeader.with(MacAlgorithm.HS256).build();
  }
}
