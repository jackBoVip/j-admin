package com.jadmin.gateway;

import com.jadmin.common.security.JwtSecurityProperties;
import com.jadmin.common.security.JwtSecuritySupport;
import java.util.Arrays;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.filter.ratelimit.KeyResolver;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.ReactiveJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusReactiveJwtDecoder;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsWebFilter;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;

/**
 * 装配网关子应用所需的限流、JWT 与跨域能力。
 */

@Configuration
public class GatewayConfiguration {

  @Bean
  KeyResolver remoteAddressKeyResolver() {
    return exchange -> {
      String hostAddress = exchange.getRequest().getRemoteAddress() == null
          ? "unknown"
          : exchange.getRequest().getRemoteAddress().getAddress().getHostAddress();
      return reactor.core.publisher.Mono.just(hostAddress);
    };
  }

  @Bean
  ReactiveJwtDecoder reactiveJwtDecoder(JwtSecurityProperties properties) {
    return NimbusReactiveJwtDecoder.withSecretKey(JwtSecuritySupport.hmacSecretKey(properties.getSecret()))
        .macAlgorithm(MacAlgorithm.HS256)
        .build();
  }

  @Bean
  CorsWebFilter corsWebFilter(
      @Value("${JADMIN_CORS_ALLOWED_ORIGIN_PATTERNS:http://localhost:*,http://127.0.0.1:*}") String allowedOriginPatterns
  ) {
    CorsConfiguration configuration = new CorsConfiguration();
    configuration.setAllowCredentials(true);
    configuration.setAllowedOriginPatterns(parseCommaSeparatedValues(allowedOriginPatterns));
    configuration.setAllowedHeaders(List.of("*"));
    configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
    configuration.setExposedHeaders(List.of("Authorization", "X-Trace-Id"));

    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", configuration);
    return new CorsWebFilter(source);
  }

  private List<String> parseCommaSeparatedValues(String source) {
    return Arrays.stream(source.split(","))
        .map(String::trim)
        .filter(value -> !value.isBlank())
        .toList();
  }
}
