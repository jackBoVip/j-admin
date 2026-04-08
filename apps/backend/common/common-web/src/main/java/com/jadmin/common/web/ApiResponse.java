package com.jadmin.common.web;

/**
 * 统一定义网关与子应用之间的标准响应体。
 */

public record ApiResponse<T>(String code, String message, T data, String traceId) {

  /**
   * 构造携带业务数据的成功响应。
   *
   * @param data 响应数据
   * @return 成功响应
   */

  public static <T> ApiResponse<T> success(T data) {
    return new ApiResponse<>("0", "success", data, TraceIdHolder.getOrCreate());
  }

  /**
   * 构造不携带业务数据的成功响应。
   *
   * @return 成功响应
   */

  public static ApiResponse<Void> success() {
    return success(null);
  }

  /**
   * 构造失败响应。
   *
   * @param code 业务错误码
   * @param message 失败原因
   * @return 失败响应
   */

  public static <T> ApiResponse<T> failure(String code, String message) {
    return new ApiResponse<>(code, message, null, TraceIdHolder.getOrCreate());
  }
}
