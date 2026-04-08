package com.jadmin.auth.infrastructure;

import com.jadmin.common.cache.CacheKeys;
import java.time.Duration;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

/**
 * 记录已吊销会话，供网关拦截失效令牌。
 */

@Component
public class RevokedSessionStore {

  private final StringRedisTemplate stringRedisTemplate;

  public RevokedSessionStore(StringRedisTemplate stringRedisTemplate) {
    this.stringRedisTemplate = stringRedisTemplate;
  }

  /**
   * 吊销指定会话并设置与访问令牌一致的剩余 TTL。
   *
   * @param sessionId 会话ID
   * @param ttl 剩余有效时长
   */

  public void revoke(String sessionId, Duration ttl) {
    if (ttl.isNegative() || ttl.isZero()) {
      return;
    }

    stringRedisTemplate.opsForValue().set(CacheKeys.authRevokedSession(sessionId), "1", ttl);
  }
}
