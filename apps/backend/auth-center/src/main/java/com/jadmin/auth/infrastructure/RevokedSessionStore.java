package com.jadmin.auth.infrastructure;

import com.jadmin.common.cache.CacheKeys;
import java.time.Duration;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

@Component
public class RevokedSessionStore {

  private final StringRedisTemplate stringRedisTemplate;

  public RevokedSessionStore(StringRedisTemplate stringRedisTemplate) {
    this.stringRedisTemplate = stringRedisTemplate;
  }

  public void revoke(String sessionId, Duration ttl) {
    if (ttl.isNegative() || ttl.isZero()) {
      return;
    }

    stringRedisTemplate.opsForValue().set(CacheKeys.authRevokedSession(sessionId), "1", ttl);
  }
}
