package com.jadmin.common.cache;

import java.time.Duration;
import java.util.List;

public record CacheBackoffPolicy(List<Duration> steps) {

  public CacheBackoffPolicy {
    steps = List.copyOf(steps);
  }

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

  public Duration delayForAttempt(int attempt) {
    int index = Math.max(0, Math.min(attempt, steps.size() - 1));
    return steps.get(index);
  }
}
