package com.jadmin.auth.api.error;

import com.jadmin.common.web.ApiErrorCode;
import org.springframework.http.HttpStatus;

/**
 * 定义认证中心稳定错误码。
 */
public enum AuthErrorCode implements ApiErrorCode {
  INVALID_CREDENTIALS("AUTH-1001", "Invalid account or password", HttpStatus.UNAUTHORIZED),
  ACCOUNT_NOT_FOUND("AUTH-1002", "Account not found", HttpStatus.NOT_FOUND),
  TOKEN_EXPIRED("AUTH-1003", "Session token expired", HttpStatus.UNAUTHORIZED),
  ACCOUNT_LOCKED("AUTH-1004", "Account is locked", HttpStatus.FORBIDDEN),
  CAPTCHA_FAILED("AUTH-1005", "Captcha verification failed", HttpStatus.BAD_REQUEST),
  CAPTCHA_PENDING("AUTH-1006", "Captcha verification is still pending", HttpStatus.BAD_REQUEST),
  CODE_INVALID("AUTH-1007", "Verification code is invalid or expired", HttpStatus.BAD_REQUEST);

  private final String code;
  private final String message;
  private final HttpStatus status;

  AuthErrorCode(String code, String message, HttpStatus status) {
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
