package com.jadmin.common.web;

import java.util.stream.Collectors;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

  @ExceptionHandler(ApiException.class)
  public ResponseEntity<ApiResponse<Void>> handleApiException(ApiException exception) {
    return ResponseEntity.status(exception.getStatus())
        .body(ApiResponse.failure(exception.getCode(), exception.getMessage()));
  }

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

    return ResponseEntity.badRequest().body(ApiResponse.failure("A0005", message));
  }

  @ExceptionHandler(Exception.class)
  public ResponseEntity<ApiResponse<Void>> handleUnexpectedException(Exception exception) {
    return ResponseEntity.internalServerError()
        .body(ApiResponse.failure("S0001", exception.getMessage()));
  }
}
