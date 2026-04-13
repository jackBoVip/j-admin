package com.jadmin.common.web;

import org.springframework.http.HttpStatus;

/**
 * 定义跨服务共享的通用错误码。
 */
public enum CommonErrorCode implements ApiErrorCode {
  VALIDATION_FAILED("COMMON-4000", "Request validation failed", HttpStatus.BAD_REQUEST),
  UNEXPECTED_ERROR("COMMON-5000", "Unexpected server error", HttpStatus.INTERNAL_SERVER_ERROR);

  private final String code;
  private final String message;
  private final HttpStatus status;

  CommonErrorCode(String code, String message, HttpStatus status) {
    this.code = code;
    this.message = message;
    this.status = status;
  }

  @Override
  public String code() {
    return code;
  }

  @Override
  public String message() {
    return message;
  }

  @Override
  public HttpStatus status() {
    return status;
  }
}
