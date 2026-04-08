package com.jadmin.auth.domain.model;

import com.jadmin.common.web.ApiException;
import org.springframework.http.HttpStatus;

/**
 * 定义认证子应用的标准错误码与状态码映射。
 */

public enum AuthError {
  INVALID_CREDENTIALS("A0001", "invalidCredentials", HttpStatus.UNAUTHORIZED),
  ACCOUNT_NOT_FOUND("A0001", "accountNotFound", HttpStatus.NOT_FOUND),
  TOKEN_EXPIRED("A0002", "tokenExpired", HttpStatus.UNAUTHORIZED),
  ACCOUNT_LOCKED("A0004", "accountLocked", HttpStatus.FORBIDDEN),
  CAPTCHA_FAILED("A0005", "captchaFailed", HttpStatus.BAD_REQUEST),
  CAPTCHA_PENDING("A0005", "captchaPending", HttpStatus.BAD_REQUEST),
  CODE_INVALID("A0001", "codeInvalid", HttpStatus.BAD_REQUEST);

  private final String code;
  private final String message;
  private final HttpStatus status;

  AuthError(String code, String message, HttpStatus status) {
    this.code = code;
    this.message = message;
    this.status = status;
  }

  /**
   * 构造可直接抛出的统一业务异常。
   *
   * @return 业务异常
   */

  public ApiException exception() {
    return new ApiException(code, message, status);
  }
}
