package com.jadmin.common.cache;

import com.jadmin.common.cache.codec.CachePayloadCodec;

public record CacheKey<T>(
    CacheDomain domain,
    String value,
    CacheTtlPolicy ttlPolicy,
    CacheMode mode,
    CachePayloadCodec<T> codec
) {

  public static <T> CacheKey<T> plain(
      CacheDomain domain,
      String value,
      CacheTtlPolicy ttlPolicy,
      CachePayloadCodec<T> codec
  ) {
    return new CacheKey<>(domain, value, ttlPolicy, CacheMode.PLAIN, codec);
  }

  public static <T> CacheKey<T> logical(
      CacheDomain domain,
      String value,
      CacheTtlPolicy ttlPolicy,
      CachePayloadCodec<T> codec
  ) {
    return new CacheKey<>(domain, value, ttlPolicy, CacheMode.LOGICAL, codec);
  }

  public String lockKey() {
    return CacheKeys.lock(value);
  }
}
