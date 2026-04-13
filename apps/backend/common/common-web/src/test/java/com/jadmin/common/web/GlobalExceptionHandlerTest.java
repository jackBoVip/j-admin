package com.jadmin.common.web;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.validation.BeanPropertyBindingResult;
import org.springframework.validation.BindException;
import org.springframework.validation.FieldError;

import static org.assertj.core.api.Assertions.assertThat;

class GlobalExceptionHandlerTest {

  private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

  @Test
  void returnsApiExceptionCodeAndStatus() {
    var response = handler.handleApiException(
        new ApiException("AUTH-1001", "Invalid account or password", HttpStatus.UNAUTHORIZED)
    );

    assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    assertThat(response.getBody()).isNotNull();
    assertThat(response.getBody().code()).isEqualTo("AUTH-1001");
    assertThat(response.getBody().message()).isEqualTo("Invalid account or password");
    assertThat(response.getBody().traceId()).isNotBlank();
  }

  @Test
  void mapsValidationErrorsToCommonValidationCode() {
    BeanPropertyBindingResult bindingResult = new BeanPropertyBindingResult(new Object(), "request");
    bindingResult.addError(new FieldError("request", "account", "must not be blank"));
    BindException exception = new BindException(bindingResult);

    var response = handler.handleValidationException(exception);

    assertThat(response.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    assertThat(response.getBody()).isNotNull();
    assertThat(response.getBody().code()).isEqualTo("COMMON-4000");
    assertThat(response.getBody().message()).contains("account");
  }

  @Test
  void masksUnexpectedExceptionMessage() {
    var response = handler.handleUnexpectedException(new IllegalStateException("sensitive"));

    assertThat(response.getStatusCode()).isEqualTo(HttpStatus.INTERNAL_SERVER_ERROR);
    assertThat(response.getBody()).isNotNull();
    assertThat(response.getBody().code()).isEqualTo("COMMON-5000");
    assertThat(response.getBody().message()).isEqualTo("Unexpected server error");
  }
}
