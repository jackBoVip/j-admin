package com.jadmin.auth.api.client;

import com.jadmin.auth.api.AuthApiPaths;
import com.jadmin.auth.api.dto.AuthDtos.CaptchaChallenge;
import com.jadmin.auth.api.dto.AuthDtos.CaptchaVerifyRequest;
import com.jadmin.auth.api.dto.AuthDtos.CaptchaVerifyResult;
import com.jadmin.auth.api.dto.AuthDtos.CurrentUserResponse;
import com.jadmin.auth.api.dto.AuthDtos.LoginCredentialChallenge;
import com.jadmin.auth.api.dto.AuthDtos.LoginRequest;
import com.jadmin.auth.api.dto.AuthDtos.LoginResponse;
import com.jadmin.auth.api.dto.AuthDtos.LogoutRequest;
import com.jadmin.auth.api.dto.AuthDtos.PasswordResetCodeRequest;
import com.jadmin.auth.api.dto.AuthDtos.PasswordResetCodeResponse;
import com.jadmin.auth.api.dto.AuthDtos.PasswordResetConfirmRequest;
import com.jadmin.auth.api.dto.AuthDtos.PasswordResetConfirmResponse;
import com.jadmin.auth.api.dto.AuthDtos.PasswordResetVerifyRequest;
import com.jadmin.auth.api.dto.AuthDtos.PasswordResetVerifyResponse;
import com.jadmin.auth.api.dto.AuthDtos.RefreshTokenRequest;
import com.jadmin.auth.api.dto.AuthDtos.RefreshTokenResponse;
import com.jadmin.common.web.ApiResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.service.annotation.GetExchange;
import org.springframework.web.service.annotation.HttpExchange;
import org.springframework.web.service.annotation.PostExchange;

/**
 * 提供认证中心的声明式 HTTP 契约。
 */
@HttpExchange(AuthApiPaths.ROOT)
public interface AuthCenterHttpClient {

  @PostExchange(AuthApiPaths.CAPTCHA_CHALLENGE)
  ApiResponse<CaptchaChallenge> requestCaptchaChallenge();

  @PostExchange(AuthApiPaths.CAPTCHA_VERIFY)
  ApiResponse<CaptchaVerifyResult> verifyCaptcha(@RequestBody CaptchaVerifyRequest request);

  @GetExchange(AuthApiPaths.LOGIN_CHALLENGE)
  ApiResponse<LoginCredentialChallenge> requestLoginCredentialChallenge();

  @PostExchange(AuthApiPaths.LOGIN)
  ApiResponse<LoginResponse> login(@RequestBody LoginRequest request);

  @PostExchange(AuthApiPaths.REFRESH)
  ApiResponse<RefreshTokenResponse> refresh(@RequestBody RefreshTokenRequest request);

  @PostExchange(AuthApiPaths.LOGOUT)
  ApiResponse<Void> logout(
      @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization,
      @RequestBody LogoutRequest request
  );

  @PostExchange(AuthApiPaths.LOGOUT_ALL)
  ApiResponse<Void> logoutAll(@RequestHeader(HttpHeaders.AUTHORIZATION) String authorization);

  @GetExchange(AuthApiPaths.CURRENT_USER)
  ApiResponse<CurrentUserResponse> currentUser(@RequestHeader(HttpHeaders.AUTHORIZATION) String authorization);

  @PostExchange(AuthApiPaths.PASSWORD_RESET_CODE)
  ApiResponse<PasswordResetCodeResponse> sendPasswordResetCode(@RequestBody PasswordResetCodeRequest request);

  @PostExchange(AuthApiPaths.PASSWORD_RESET_VERIFY)
  ApiResponse<PasswordResetVerifyResponse> verifyPasswordResetCode(@RequestBody PasswordResetVerifyRequest request);

  @PostExchange(AuthApiPaths.PASSWORD_RESET_CONFIRM)
  ApiResponse<PasswordResetConfirmResponse> confirmPasswordReset(
      @RequestBody PasswordResetConfirmRequest request
  );
}
