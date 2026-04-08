package com.jadmin.common.cache;

import com.jadmin.common.cache.codec.CachePayloadCodec;
import com.jadmin.common.cache.model.LogicalCacheValue;
import java.time.Instant;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.locks.LockSupport;
import java.util.function.Supplier;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

/**
 * 提供基于 Redis 的缓存读写与重建控制能力。
 */

@Component
public class RedisCacheSupport {

  private static final String NULL_MARKER = "__jadmin_null__";

  private final StringRedisTemplate redisTemplate;
  private final ObjectMapper objectMapper;
  private final ExecutorService cacheRefreshExecutor;
  private final CacheBackoffPolicy cacheBackoffPolicy;

  public RedisCacheSupport(
      StringRedisTemplate redisTemplate,
      ObjectMapper objectMapper,
      ExecutorService cacheRefreshExecutor,
      CacheBackoffPolicy cacheBackoffPolicy
  ) {
    this.redisTemplate = redisTemplate;
    this.objectMapper = objectMapper;
    this.cacheRefreshExecutor = cacheRefreshExecutor;
    this.cacheBackoffPolicy = cacheBackoffPolicy;
  }

  /**
   * 读取缓存，未命中时按缓存模式触发加载回源。
   *
   * @param key 缓存键定义
   * @param loader 回源加载函数
   * @return 缓存值
   */

  public <T> T getOrLoad(CacheKey<T> key, Supplier<T> loader) {
    return switch (key.mode()) {
      case PLAIN -> getOrLoadPlain(key, loader);
      case LOGICAL -> getOrLoadLogical(key, loader);
    };
  }

  /**
   * 写入缓存值，按缓存模式决定序列化与过期行为。
   *
   * @param key 缓存键定义
   * @param value 待写入值
   */

  public <T> void put(CacheKey<T> key, T value) {
    if (value == null) {
      setNull(key);
      return;
    }

    switch (key.mode()) {
      case PLAIN -> redisTemplate.opsForValue().set(
          key.value(),
          key.codec().serialize(value),
          key.ttlPolicy().ttl()
      );
      case LOGICAL -> setLogical(key, value);
    }
  }

  /**
   * 写入空值标记，避免缓存穿透。
   *
   * @param key 缓存键定义
   */

  public void setNull(CacheKey<?> key) {
    redisTemplate.opsForValue().set(key.value(), NULL_MARKER, CacheTtlPolicy.NULL_VALUE.ttl());
  }

  /**
   * 判断指定 Redis 键是否存在。
   *
   * @param key Redis 键
   * @return 是否存在
   */

  public boolean exists(String key) {
    return Boolean.TRUE.equals(redisTemplate.hasKey(key));
  }

  /**
   * 判断指定缓存键定义对应的 Redis 键是否存在。
   *
   * @param key 缓存键定义
   * @return 是否存在
   */

  public boolean exists(CacheKey<?> key) {
    return exists(key.value());
  }

  /**
   * 删除指定 Redis 键。
   *
   * @param key Redis 键
   */

  public void delete(String key) {
    redisTemplate.delete(key);
  }

  /**
   * 删除指定缓存键定义对应的 Redis 键。
   *
   * @param key 缓存键定义
   */

  public void delete(CacheKey<?> key) {
    delete(key.value());
  }

  /**
   * 直接读取缓存值，不触发回源加载。
   *
   * @param key 缓存键定义
   * @return 缓存值
   */

  public <T> T read(CacheKey<T> key) {
    String cached = redisTemplate.opsForValue().get(key.value());
    return switch (key.mode()) {
      case PLAIN -> decodePlain(cached, key.codec());
      case LOGICAL -> decodeLogical(cached, key);
    };
  }

  private <T> T getOrLoadPlain(CacheKey<T> key, Supplier<T> loader) {
    String cached = redisTemplate.opsForValue().get(key.value());
    if (cached != null) {
      return decodePlain(cached, key.codec());
    }

    return rebuildWithMutex(key, loader);
  }

  private <T> T getOrLoadLogical(CacheKey<T> key, Supplier<T> loader) {
    String cached = redisTemplate.opsForValue().get(key.value());
    if (cached == null) {
      return rebuildLogical(key, loader);
    }

    return decodeLogicalValue(cached, key, loader);
  }

  private <T> T decodeLogical(String cached, CacheKey<T> key) {
    if (cached == null) {
      return null;
    }
    return decodeLogicalValue(cached, key, null);
  }

  private <T> T decodeLogicalValue(String cached, CacheKey<T> key, Supplier<T> loader) {
    if (NULL_MARKER.equals(cached)) {
      return null;
    }

    try {
      LogicalCacheValue logicalCacheValue = objectMapper.readValue(cached, LogicalCacheValue.class);
      T value = logicalCacheValue.nullValue()
          ? null
          : key.codec().deserialize(logicalCacheValue.payload());

      if (logicalCacheValue.expiresAtEpochMilli() > Instant.now().toEpochMilli()) {
        return value;
      }

      if (loader != null && tryAcquireLock(key.lockKey())) {
        cacheRefreshExecutor.submit(() -> refreshLogicalValue(key, loader));
      }
      return value;
    } catch (Exception exception) {
      throw new IllegalStateException("Failed to read logical cache value for key " + key.value(), exception);
    }
  }

  private <T> T rebuildWithMutex(CacheKey<T> key, Supplier<T> loader) {
    for (int attempt = 0; attempt < cacheBackoffPolicy.steps().size(); attempt++) {
      if (tryAcquireLock(key.lockKey())) {
        try {
          T loaded = loader.get();
          if (loaded == null) {
            setNull(key);
            return null;
          }

          put(key, loaded);
          return loaded;
        } finally {
          delete(key.lockKey());
        }
      }

      pause(attempt);
      String cached = redisTemplate.opsForValue().get(key.value());
      if (cached != null) {
        return decodePlain(cached, key.codec());
      }
    }

    T fallback = loader.get();
    if (fallback == null) {
      setNull(key);
      return null;
    }

    put(key, fallback);
    return fallback;
  }

  private <T> T rebuildLogical(CacheKey<T> key, Supplier<T> loader) {
    T loaded = loader.get();
    if (loaded == null) {
      setNull(key);
      return null;
    }

    setLogical(key, loaded);
    return loaded;
  }

  private <T> void refreshLogicalValue(CacheKey<T> key, Supplier<T> loader) {
    try {
      T refreshed = loader.get();
      if (refreshed == null) {
        setNull(key);
        return;
      }

      setLogical(key, refreshed);
    } finally {
      delete(key.lockKey());
    }
  }

  private boolean tryAcquireLock(String lockKey) {
    return Boolean.TRUE.equals(
        redisTemplate.opsForValue().setIfAbsent(lockKey, "1", CacheTtlPolicy.NULL_VALUE.ttl())
    );
  }

  private void pause(int attempt) {
    LockSupport.parkNanos(cacheBackoffPolicy.delayForAttempt(attempt).toNanos());
  }

  private <T> T decodePlain(String cached, CachePayloadCodec<T> codec) {
    if (cached == null || NULL_MARKER.equals(cached)) {
      return null;
    }
    return codec.deserialize(cached);
  }

  private <T> void setLogical(CacheKey<T> key, T value) {
    try {
      LogicalCacheValue wrapper = new LogicalCacheValue(
          key.codec().serialize(value),
          Instant.now().plus(key.ttlPolicy().ttl()).toEpochMilli(),
          false
      );
      redisTemplate.opsForValue().set(
          key.value(),
          objectMapper.writeValueAsString(wrapper),
          key.ttlPolicy().baseTtl()
      );
    } catch (Exception exception) {
      throw new IllegalStateException("Failed to write logical cache value for key " + key.value(), exception);
    }
  }
}
