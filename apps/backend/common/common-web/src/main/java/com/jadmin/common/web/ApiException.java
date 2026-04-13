package com.jadmin.common.web;

import org.springframework.http.HttpStatus;

/**
 * 统一封装子应用对外返回的业务异常，包含错误码与 HTTP 状态。
 */

public class ApiException extends RuntimeException {

  private final String code;
  private final HttpStatus status;

  public ApiException(ApiErrorCode errorCode) {
    this(errorCode.code(), errorCode.message(), errorCode.status());
  }

  public ApiException(String code, String message, HttpStatus status) {
    super(message);
    this.code = code;
    this.status = status;
  }

  /**
   * 返回业务错误码。
   *
   * @return 业务错误码
   */

  public String getCode() {
    return code;
  }

  /**
   * 返回与错误码对应的 HTTP 状态。
   *
   * @return HTTP 状态
   */

  public HttpStatus getStatus() {
    return status;
  }
}
