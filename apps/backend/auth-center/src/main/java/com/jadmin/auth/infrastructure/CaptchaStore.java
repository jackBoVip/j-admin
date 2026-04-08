package com.jadmin.auth.infrastructure;

import com.jadmin.auth.interfaces.dto.AuthDtos.CaptchaChallenge;
import com.jadmin.common.cache.CacheDomain;
import com.jadmin.common.cache.CacheKey;
import com.jadmin.common.cache.CacheKeys;
import com.jadmin.common.cache.CacheTtlPolicy;
import com.jadmin.common.cache.RedisCacheSupport;
import com.jadmin.common.cache.codec.CacheCodecFactory;
import com.jadmin.common.cache.codec.CachePayloadCodec;
import org.springframework.stereotype.Component;

/**
 * 管理验证码挑战在缓存中的读写。
 */

@Component
public class CaptchaStore {

  private final RedisCacheSupport redisCacheSupport;
  private final CachePayloadCodec<CaptchaChallenge> codec;

  public CaptchaStore(RedisCacheSupport redisCacheSupport, CacheCodecFactory cacheCodecFactory) {
    this.redisCacheSupport = redisCacheSupport;
    this.codec = cacheCodecFactory.forType(CaptchaChallenge.class);
  }

  /**
   * 保存验证码挑战。
   *
   * @param challenge 验证码挑战
   */

  public void save(CaptchaChallenge challenge) {
    redisCacheSupport.put(cacheKey(challenge.id()), challenge);
  }

  /**
   * 按挑战ID查询验证码挑战。
   *
   * @param challengeId 验证码挑战ID
   * @return 验证码挑战，不存在时返回 {@code null}
   */

  public CaptchaChallenge find(String challengeId) {
    if (challengeId == null || challengeId.isBlank()) {
      return null;
    }
    return redisCacheSupport.read(cacheKey(challengeId));
  }

  private CacheKey<CaptchaChallenge> cacheKey(String challengeId) {
    return CacheKey.plain(
        CacheDomain.AUTH_CAPTCHA,
        CacheKeys.authCaptcha(challengeId),
        CacheTtlPolicy.AUTH_CAPTCHA,
        codec
    );
  }
}
