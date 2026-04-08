package com.jadmin.common.cache;

import java.time.Duration;
import java.util.List;

/**
 * 定义缓存重建失败重试时的退避步长策略。
 */

public record CacheBackoffPolicy(List<Duration> steps) {

  public CacheBackoffPolicy {
    steps = List.copyOf(steps);
  }

  /**
   * 创建默认缓存退避策略。
   *
   * @return 默认退避策略
   */

  public static CacheBackoffPolicy standard() {
    return new CacheBackoffPolicy(List.of(
        Duration.ofMillis(25),
        Duration.ofMillis(50),
        Duration.ofMillis(75),
        Duration.ofMillis(125),
        Duration.ofMillis(200),
        Duration.ofMillis(320)
    ));
  }

  /**
   * 根据重试次数返回对应的等待时长。
   *
   * @param attempt 当前重试次数（从 0 开始）
   * @return 对应的退避时长
   */

  public Duration delayForAttempt(int attempt) {
    int index = Math.max(0, Math.min(attempt, steps.size() - 1));
    return steps.get(index);
  }
}
