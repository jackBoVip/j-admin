package com.jadmin.common.web;

import java.lang.ScopedValue.CallableOp;
import java.util.UUID;

public final class TraceIdHolder {

  private static final ScopedValue<String> TRACE_ID = ScopedValue.newInstance();

  private TraceIdHolder() {
  }

  public static String get() {
    return TRACE_ID.orElse(null);
  }

  public static String getOrCreate() {
    return TRACE_ID.orElse(UUID.randomUUID().toString());
  }

  public static <T, X extends Throwable> T callWith(String traceId, CallableOp<T, X> action)
      throws X {
    return ScopedValue.where(TRACE_ID, traceId).call(action);
  }

  public static void runWith(String traceId, Runnable action) {
    ScopedValue.where(TRACE_ID, traceId).run(action);
  }
}
