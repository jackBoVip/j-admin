package com.jadmin.common.cache;

/**
 * 定义缓存失效事件的 Redis 频道常量。
 */

public final class CacheEvictionTopic {

  /**
   * 缓存失效广播频道。
   */

  public static final String CHANNEL = "jadmin:cache:evict";

  private CacheEvictionTopic() {
  }
}
