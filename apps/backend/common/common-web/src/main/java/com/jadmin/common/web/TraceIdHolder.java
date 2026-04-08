package com.jadmin.common.web;

import java.lang.ScopedValue.CallableOp;
import java.util.UUID;

/**
 * 管理当前请求链路中的追踪ID上下文。
 */

public final class TraceIdHolder {

  private static final ScopedValue<String> TRACE_ID = ScopedValue.newInstance();

  private TraceIdHolder() {
  }

  /**
   * 返回当前上下文中的追踪ID。
   *
   * @return 追踪ID，不存在时返回 {@code null}
   */

  public static String get() {
    return TRACE_ID.orElse(null);
  }

  /**
   * 返回当前追踪ID，不存在时生成临时追踪ID。
   *
   * @return 追踪ID
   */

  public static String getOrCreate() {
    return TRACE_ID.orElse(UUID.randomUUID().toString());
  }

  /**
   * 在指定追踪ID上下文中执行可返回结果的动作。
   *
   * @param traceId 要绑定的追踪ID
   * @param action 业务动作
   * @return 动作执行结果
   * @throws X 动作执行过程中抛出的异常
   */

  public static <T, X extends Throwable> T callWith(String traceId, CallableOp<T, X> action)
      throws X {
    return ScopedValue.where(TRACE_ID, traceId).call(action);
  }

  /**
   * 在指定追踪ID上下文中执行无返回值动作。
   *
   * @param traceId 要绑定的追踪ID
   * @param action 业务动作
   */

  public static void runWith(String traceId, Runnable action) {
    ScopedValue.where(TRACE_ID, traceId).run(action);
  }
}
