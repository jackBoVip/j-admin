package com.jadmin.auth.infrastructure;

import com.jadmin.auth.domain.model.RefreshSession;
import com.jadmin.common.cache.CacheKeys;
import com.jadmin.common.cache.codec.CacheCodecFactory;
import com.jadmin.common.cache.codec.CachePayloadCodec;
import java.time.Duration;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

/**
 * 管理刷新令牌与会话快照的 Redis 持久化。
 */

@Component
public class RefreshTokenStore {

  private final StringRedisTemplate stringRedisTemplate;
  private final CachePayloadCodec<RefreshSession> codec;

  public RefreshTokenStore(StringRedisTemplate stringRedisTemplate, CacheCodecFactory cacheCodecFactory) {
    this.stringRedisTemplate = stringRedisTemplate;
    this.codec = cacheCodecFactory.forType(RefreshSession.class);
  }

  /**
   * 保存刷新令牌对应的会话快照。
   *
   * @param refreshToken 刷新令牌
   * @param session 会话快照
   * @param ttl 过期时长
   */

  public void store(String refreshToken, RefreshSession session, Duration ttl) {
    stringRedisTemplate.opsForValue().set(
        CacheKeys.authRefreshToken(refreshToken),
        codec.serialize(session),
        ttl
    );
  }

  /**
   * 按刷新令牌查询会话快照。
   *
   * @param refreshToken 刷新令牌
   * @return 会话快照，不存在时返回 {@code null}
   */

  public RefreshSession find(String refreshToken) {
    String raw = stringRedisTemplate.opsForValue().get(CacheKeys.authRefreshToken(refreshToken));
    return raw == null ? null : codec.deserialize(raw);
  }

  /**
   * 删除刷新令牌对应的会话快照。
   *
   * @param refreshToken 刷新令牌
   */

  public void delete(String refreshToken) {
    stringRedisTemplate.delete(CacheKeys.authRefreshToken(refreshToken));
  }
}
