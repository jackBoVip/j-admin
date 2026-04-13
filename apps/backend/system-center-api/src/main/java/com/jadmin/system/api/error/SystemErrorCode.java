package com.jadmin.system.api.error;

import com.jadmin.common.web.ApiErrorCode;
import org.springframework.http.HttpStatus;

/**
 * 定义系统中心稳定错误码。
 */
public enum SystemErrorCode implements ApiErrorCode {
  DICTIONARY_NOT_FOUND("SYSTEM-1001", "Dictionary type not found", HttpStatus.NOT_FOUND),
  LOG_QUERY_FAILED("SYSTEM-1002", "System log query failed", HttpStatus.INTERNAL_SERVER_ERROR);

  private final String code;
  private final String message;
  private final HttpStatus status;

  SystemErrorCode(String code, String message, HttpStatus status) {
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
