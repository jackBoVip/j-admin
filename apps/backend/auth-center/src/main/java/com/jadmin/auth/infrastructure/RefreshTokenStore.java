package com.jadmin.auth.infrastructure;

import com.jadmin.auth.domain.model.RefreshSession;
import com.jadmin.common.cache.CacheKeys;
import com.jadmin.common.cache.codec.CacheCodecFactory;
import com.jadmin.common.cache.codec.CachePayloadCodec;
import java.time.Duration;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

@Component
public class RefreshTokenStore {

  private final StringRedisTemplate stringRedisTemplate;
  private final CachePayloadCodec<RefreshSession> codec;

  public RefreshTokenStore(StringRedisTemplate stringRedisTemplate, CacheCodecFactory cacheCodecFactory) {
    this.stringRedisTemplate = stringRedisTemplate;
    this.codec = cacheCodecFactory.forType(RefreshSession.class);
  }

  public void store(String refreshToken, RefreshSession session, Duration ttl) {
    stringRedisTemplate.opsForValue().set(
        CacheKeys.authRefreshToken(refreshToken),
        codec.serialize(session),
        ttl
    );
  }

  public RefreshSession find(String refreshToken) {
    String raw = stringRedisTemplate.opsForValue().get(CacheKeys.authRefreshToken(refreshToken));
    return raw == null ? null : codec.deserialize(raw);
  }

  public void delete(String refreshToken) {
    stringRedisTemplate.delete(CacheKeys.authRefreshToken(refreshToken));
  }
}
