package com.jadmin.gateway;

import com.jadmin.common.cache.CacheKeys;
import com.jadmin.common.security.JwtClaimNames;
import java.util.List;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.data.redis.core.ReactiveStringRedisTemplate;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.ReactiveJwtDecoder;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import org.springframework.web.server.WebFilter;
import org.springframework.web.server.WebFilterChain;
import reactor.core.publisher.Mono;

/**
 * 在网关层校验会话是否已被吊销。
 */

@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
public class RevokedSessionWebFilter implements WebFilter {

  private static final List<String> PUBLIC_PATHS = List.of(
      "/auth/login",
      "/auth/refresh",
      "/auth/captcha/",
      "/auth/password-reset/",
      "/actuator/health"
  );

  private final ReactiveJwtDecoder jwtDecoder;
  private final ReactiveStringRedisTemplate redisTemplate;

  public RevokedSessionWebFilter(
      ReactiveJwtDecoder jwtDecoder,
      ReactiveStringRedisTemplate redisTemplate
  ) {
    this.jwtDecoder = jwtDecoder;
    this.redisTemplate = redisTemplate;
  }

  /**
   * 拦截请求并校验访问令牌对应会话状态。
   *
   * @param exchange 当前请求上下文
   * @param chain 过滤器链
   * @return 过滤处理结果
   */

  @Override
  public Mono<Void> filter(ServerWebExchange exchange, WebFilterChain chain) {
    if (HttpMethod.OPTIONS.equals(exchange.getRequest().getMethod())) {
      return chain.filter(exchange);
    }

    String path = exchange.getRequest().getPath().value();
    boolean publicPath = PUBLIC_PATHS.stream().anyMatch(path::startsWith);
    if (publicPath) {
      return chain.filter(exchange);
    }

    String authHeader = exchange.getRequest().getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
    if (authHeader == null || !authHeader.startsWith("Bearer ")) {
      return unauthorized(exchange.getResponse());
    }

    String token = authHeader.substring("Bearer ".length());
    return jwtDecoder.decode(token)
        .flatMap(jwt -> validateSession(jwt).flatMap(valid -> valid ? chain.filter(exchange) : unauthorized(exchange.getResponse())))
        .onErrorResume(error -> unauthorized(exchange.getResponse()));
  }

  private Mono<Boolean> validateSession(Jwt jwt) {
    String sessionId = jwt.getClaimAsString(JwtClaimNames.SESSION_ID);
    if (sessionId == null || sessionId.isBlank()) {
      return Mono.just(false);
    }

    return redisTemplate.hasKey(CacheKeys.authRevokedSession(sessionId))
        .map(exists -> !exists);
  }

  private Mono<Void> unauthorized(ServerHttpResponse response) {
    response.setStatusCode(HttpStatus.UNAUTHORIZED);
    return response.setComplete();
  }
}
