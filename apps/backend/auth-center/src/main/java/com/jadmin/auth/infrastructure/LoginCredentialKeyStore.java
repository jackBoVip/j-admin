package com.jadmin.auth.infrastructure;

import com.jadmin.auth.domain.model.LoginCredentialKeyTicket;
import java.time.Duration;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

/**
 * 管理登录凭证加密挑战对应私钥在 Redis 中的保存与一次性提取。
 */
@Component
public class LoginCredentialKeyStore {

  private static final String KEY_PREFIX = "auth:login-credential-key:";
  private static final Duration TTL = Duration.ofMinutes(2);

  private final StringRedisTemplate redisTemplate;
  private final ObjectMapper objectMapper;

  public LoginCredentialKeyStore(StringRedisTemplate redisTemplate, ObjectMapper objectMapper) {
    this.redisTemplate = redisTemplate;
    this.objectMapper = objectMapper;
  }

  /**
   * 保存短时效登录凭证私钥票据。
   *
   * @param ticket 私钥票据
   */
  public void save(LoginCredentialKeyTicket ticket) {
    try {
      redisTemplate.opsForValue().set(cacheKey(ticket.keyId()), objectMapper.writeValueAsString(ticket), TTL);
    } catch (Exception exception) {
      throw new IllegalStateException("Failed to persist login credential key ticket", exception);
    }
  }

  /**
   * 一次性提取私钥票据。提取成功后将从缓存中删除。
   *
   * @param keyId 私钥票据 ID
   * @return 私钥票据，不存在时返回 {@code null}
   */
  public LoginCredentialKeyTicket take(String keyId) {
    if (keyId == null || keyId.isBlank()) {
      return null;
    }

    try {
      String payload = redisTemplate.opsForValue().getAndDelete(cacheKey(keyId));
      return payload == null ? null : objectMapper.readValue(payload, LoginCredentialKeyTicket.class);
    } catch (Exception exception) {
      throw new IllegalStateException("Failed to read login credential key ticket", exception);
    }
  }

  private String cacheKey(String keyId) {
    return KEY_PREFIX + keyId;
  }
}
