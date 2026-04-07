package com.jadmin.common.web;

public record ApiResponse<T>(String code, String message, T data, String traceId) {

  public static <T> ApiResponse<T> success(T data) {
    return new ApiResponse<>("0", "success", data, TraceIdHolder.getOrCreate());
  }

  public static ApiResponse<Void> success() {
    return success(null);
  }

  public static <T> ApiResponse<T> failure(String code, String message) {
    return new ApiResponse<>(code, message, null, TraceIdHolder.getOrCreate());
  }
}
