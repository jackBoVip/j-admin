package com.jadmin.common.cache;

import java.time.Duration;
import java.util.concurrent.ThreadLocalRandom;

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

  public Duration ttl() {
    if (!jitter) {
      return baseTtl;
    }

    long seconds = baseTtl.toSeconds();
    long bound = Math.max(1, Math.round(seconds * 0.2));
    long delta = ThreadLocalRandom.current().nextLong(-bound, bound + 1);
    return Duration.ofSeconds(Math.max(1, seconds + delta));
  }

  public Duration baseTtl() {
    return baseTtl;
  }
}
