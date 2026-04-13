package com.jadmin.common.web;

import org.springframework.http.HttpStatus;

/**
 * 统一约束后端错误码、默认消息与 HTTP 状态的组合。
 */
public interface ApiErrorCode {

  /**
   * 返回稳定错误码。
   *
   * @return 错误码
   */
  String code();

  /**
   * 返回默认错误消息。
   *
   * @return 错误消息
   */
  String message();

  /**
   * 返回建议映射的 HTTP 状态。
   *
   * @return HTTP 状态
   */
  HttpStatus status();

  /**
   * 构造默认消息的业务异常。
   *
   * @return 标准业务异常
   */
  default ApiException exception() {
    return new ApiException(this);
  }

  /**
   * 构造自定义消息的业务异常。
   *
   * @param customMessage 自定义消息
   * @return 标准业务异常
   */
  default ApiException exception(String customMessage) {
    return new ApiException(code(), customMessage, status());
  }
}
