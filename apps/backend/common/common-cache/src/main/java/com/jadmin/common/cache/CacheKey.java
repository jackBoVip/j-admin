package com.jadmin.common.cache;

import com.jadmin.common.cache.codec.CachePayloadCodec;

/**
 * 统一描述缓存键的域、TTL、模式与编解码策略。
 */

public record CacheKey<T>(
    CacheDomain domain,
    String value,
    CacheTtlPolicy ttlPolicy,
    CacheMode mode,
    CachePayloadCodec<T> codec
) {

  /**
   * 创建普通缓存模式的缓存键定义。
   *
   * @param domain 缓存所属业务域
   * @param value 缓存键值
   * @param ttlPolicy 过期策略
   * @param codec 载荷编解码器
   * @return 普通缓存键定义
   */

  public static <T> CacheKey<T> plain(
      CacheDomain domain,
      String value,
      CacheTtlPolicy ttlPolicy,
      CachePayloadCodec<T> codec
  ) {
    return new CacheKey<>(domain, value, ttlPolicy, CacheMode.PLAIN, codec);
  }

  /**
   * 创建逻辑过期模式的缓存键定义。
   *
   * @param domain 缓存所属业务域
   * @param value 缓存键值
   * @param ttlPolicy 过期策略
   * @param codec 载荷编解码器
   * @return 逻辑过期缓存键定义
   */

  public static <T> CacheKey<T> logical(
      CacheDomain domain,
      String value,
      CacheTtlPolicy ttlPolicy,
      CachePayloadCodec<T> codec
  ) {
    return new CacheKey<>(domain, value, ttlPolicy, CacheMode.LOGICAL, codec);
  }

  /**
   * 返回当前缓存键对应的互斥锁键。
   *
   * @return 互斥锁键
   */

  public String lockKey() {
    return CacheKeys.lock(value);
  }
}
