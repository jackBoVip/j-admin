package com.jadmin.common.cache;

import java.time.Duration;
import java.util.concurrent.ThreadLocalRandom;

/**
 * 定义各缓存域默认 TTL 与抖动策略。
 */

public enum CacheTtlPolicy {
  IAM_USER(Duration.ofMinutes(5), true),
  IAM_MENUS(Duration.ofMinutes(10), true),
  IAM_PERMISSIONS(Duration.ofMinutes(10), true),
  IAM_DEPT_TREE(Duration.ofMinutes(15), true),
  SYSTEM_DICT(Duration.ofMinutes(60), true),
  AUTH_CAPTCHA(Duration.ofMinutes(5), false),
  AUTH_RESET_CODE(Duration.ofMinutes(5), false),
  AUTH_LOGIN_FAIL(Duration.ofMinutes(30), false),
  NULL_VALUE(Duration.ofSeconds(60), false);

  private final Duration baseTtl;
  private final boolean jitter;

  CacheTtlPolicy(Duration baseTtl, boolean jitter) {
    this.baseTtl = baseTtl;
    this.jitter = jitter;
  }

  /**
   * 返回当前策略的有效 TTL。
   *
   * @return TTL 时长
   */

  public Duration ttl() {
    if (!jitter) {
      return baseTtl;
    }

    long seconds = baseTtl.toSeconds();
    long bound = Math.max(1, Math.round(seconds * 0.2));
    long delta = ThreadLocalRandom.current().nextLong(-bound, bound + 1);
    return Duration.ofSeconds(Math.max(1, seconds + delta));
  }

  /**
   * 返回当前策略的基础 TTL（未加抖动）。
   *
   * @return 基础 TTL
   */

  public Duration baseTtl() {
    return baseTtl;
  }
}
