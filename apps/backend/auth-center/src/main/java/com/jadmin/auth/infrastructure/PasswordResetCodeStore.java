package com.jadmin.auth.infrastructure;

import com.jadmin.auth.domain.model.PasswordResetCodePayload;
import com.jadmin.common.cache.CacheDomain;
import com.jadmin.common.cache.CacheKey;
import com.jadmin.common.cache.CacheKeys;
import com.jadmin.common.cache.CacheTtlPolicy;
import com.jadmin.common.cache.RedisCacheSupport;
import com.jadmin.common.cache.codec.CacheCodecFactory;
import com.jadmin.common.cache.codec.CachePayloadCodec;
import org.springframework.stereotype.Component;

@Component
public class PasswordResetCodeStore {

  private final RedisCacheSupport redisCacheSupport;
  private final CachePayloadCodec<PasswordResetCodePayload> codec;

  public PasswordResetCodeStore(RedisCacheSupport redisCacheSupport, CacheCodecFactory cacheCodecFactory) {
    this.redisCacheSupport = redisCacheSupport;
    this.codec = cacheCodecFactory.forType(PasswordResetCodePayload.class);
  }

  public void save(String tenantId, String account, PasswordResetCodePayload payload) {
    redisCacheSupport.put(cacheKey(tenantId, account), payload);
  }

  public PasswordResetCodePayload find(String tenantId, String account) {
    return redisCacheSupport.read(cacheKey(tenantId, account));
  }

  public void delete(String tenantId, String account) {
    redisCacheSupport.delete(cacheKey(tenantId, account));
  }

  private CacheKey<PasswordResetCodePayload> cacheKey(String tenantId, String account) {
    return CacheKey.plain(
        CacheDomain.AUTH_RESET_CODE,
        CacheKeys.authResetCode(tenantId, account),
        CacheTtlPolicy.AUTH_RESET_CODE,
        codec
    );
  }
}
