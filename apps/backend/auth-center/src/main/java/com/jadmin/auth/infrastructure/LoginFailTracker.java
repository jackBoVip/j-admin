package com.jadmin.auth.infrastructure;

import com.jadmin.common.cache.CacheKeys;
import com.jadmin.common.cache.CacheTtlPolicy;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

@Component
public class LoginFailTracker {

  private final StringRedisTemplate stringRedisTemplate;

  public LoginFailTracker(StringRedisTemplate stringRedisTemplate) {
    this.stringRedisTemplate = stringRedisTemplate;
  }

  public int count(String tenantId, String account) {
    String value = stringRedisTemplate.opsForValue().get(CacheKeys.authLoginFail(tenantId, account));
    return value == null ? 0 : Integer.parseInt(value);
  }

  public void increment(String tenantId, String account) {
    String key = CacheKeys.authLoginFail(tenantId, account);
    Long current = stringRedisTemplate.opsForValue().increment(key);
    if (current != null && current == 1) {
      stringRedisTemplate.expire(key, CacheTtlPolicy.AUTH_LOGIN_FAIL.ttl());
    }
  }

  public void clear(String tenantId, String account) {
    stringRedisTemplate.delete(CacheKeys.authLoginFail(tenantId, account));
  }
}
