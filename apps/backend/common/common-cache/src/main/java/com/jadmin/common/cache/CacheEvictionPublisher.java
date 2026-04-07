package com.jadmin.common.cache;

import java.util.Collection;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

@Component
public class CacheEvictionPublisher {

  private final StringRedisTemplate redisTemplate;

  public CacheEvictionPublisher(StringRedisTemplate redisTemplate) {
    this.redisTemplate = redisTemplate;
  }

  public void evict(String key) {
    redisTemplate.delete(key);
    redisTemplate.convertAndSend(CacheEvictionTopic.CHANNEL, key);
  }

  public void evict(CacheKey<?> key) {
    evict(key.value());
  }

  public void evictAll(Collection<String> keys) {
    redisTemplate.delete(keys);
    keys.forEach(key -> redisTemplate.convertAndSend(CacheEvictionTopic.CHANNEL, key));
  }

  public void evictAllKeys(Collection<? extends CacheKey<?>> keys) {
    evictAll(keys.stream().map(CacheKey::value).toList());
  }
}
