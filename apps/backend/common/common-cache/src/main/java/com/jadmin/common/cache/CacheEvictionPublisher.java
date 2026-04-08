package com.jadmin.common.cache;

import java.util.Collection;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

/**
 * 负责删除缓存并向订阅方广播失效事件。
 */

@Component
public class CacheEvictionPublisher {

  private final StringRedisTemplate redisTemplate;

  public CacheEvictionPublisher(StringRedisTemplate redisTemplate) {
    this.redisTemplate = redisTemplate;
  }

  /**
   * 删除指定缓存键并发布失效事件。
   *
   * @param key 缓存键
   */

  public void evict(String key) {
    redisTemplate.delete(key);
    redisTemplate.convertAndSend(CacheEvictionTopic.CHANNEL, key);
  }

  /**
   * 删除指定缓存定义对应的键并发布失效事件。
   *
   * @param key 缓存键定义
   */

  public void evict(CacheKey<?> key) {
    evict(key.value());
  }

  /**
   * 批量删除缓存键并逐条发布失效事件。
   *
   * @param keys 缓存键集合
   */

  public void evictAll(Collection<String> keys) {
    redisTemplate.delete(keys);
    keys.forEach(key -> redisTemplate.convertAndSend(CacheEvictionTopic.CHANNEL, key));
  }

  /**
   * 批量删除缓存键定义对应的缓存并发布失效事件。
   *
   * @param keys 缓存键定义集合
   */

  public void evictAllKeys(Collection<? extends CacheKey<?>> keys) {
    evictAll(keys.stream().map(CacheKey::value).toList());
  }
}
