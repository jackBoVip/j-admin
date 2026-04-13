package com.jadmin.common.web;

import java.util.stream.Collectors;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * 统一将子应用异常转换为标准 API 响应。
 */

@RestControllerAdvice
public class GlobalExceptionHandler {

  /**
   * 处理业务异常并保留其错误码与状态码。
   *
   * @param exception 业务异常
   * @return 标准失败响应
   */

  @ExceptionHandler(ApiException.class)
  public ResponseEntity<ApiResponse<Void>> handleApiException(ApiException exception) {
    return ResponseEntity.status(exception.getStatus())
        .body(ApiResponse.failure(exception.getCode(), exception.getMessage()));
  }

  /**
   * 处理参数校验异常并汇总字段错误信息。
   *
   * @param exception 校验异常
   * @return 标准失败响应
   */

  @ExceptionHandler({MethodArgumentNotValidException.class, BindException.class})
  public ResponseEntity<ApiResponse<Void>> handleValidationException(Exception exception) {
    String message;
    if (exception instanceof MethodArgumentNotValidException validationException) {
      message = validationException.getBindingResult().getFieldErrors().stream()
          .map(fieldError -> fieldError.getField() + ": " + fieldError.getDefaultMessage())
          .collect(Collectors.joining("; "));
    } else if (exception instanceof BindException bindException) {
      message = bindException.getBindingResult().getFieldErrors().stream()
          .map(fieldError -> fieldError.getField() + ": " + fieldError.getDefaultMessage())
          .collect(Collectors.joining("; "));
    } else {
      message = "request validation failed";
    }

    return ResponseEntity.status(CommonErrorCode.VALIDATION_FAILED.status())
        .body(ApiResponse.failure(CommonErrorCode.VALIDATION_FAILED.code(), message));
  }

  /**
   * 兜底处理未预期异常。
   *
   * @param exception 未预期异常
   * @return 标准失败响应
   */

  @ExceptionHandler(Exception.class)
  public ResponseEntity<ApiResponse<Void>> handleUnexpectedException(Exception exception) {
    return ResponseEntity.status(CommonErrorCode.UNEXPECTED_ERROR.status())
        .body(ApiResponse.failure(
            CommonErrorCode.UNEXPECTED_ERROR.code(),
            CommonErrorCode.UNEXPECTED_ERROR.message()
        ));
  }
}
