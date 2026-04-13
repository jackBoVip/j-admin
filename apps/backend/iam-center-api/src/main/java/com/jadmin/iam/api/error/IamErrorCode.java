package com.jadmin.iam.api.error;

import com.jadmin.common.web.ApiErrorCode;
import org.springframework.http.HttpStatus;

/**
 * 定义 IAM 中心稳定错误码。
 */
public enum IamErrorCode implements ApiErrorCode {
  MENU_CONFIG_INVALID("IAM-1001", "Menu configuration is invalid", HttpStatus.INTERNAL_SERVER_ERROR),
  PERMISSION_DENIED("IAM-1002", "Permission denied", HttpStatus.FORBIDDEN);

  private final String code;
  private final String message;
  private final HttpStatus status;

  IamErrorCode(String code, String message, HttpStatus status) {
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
