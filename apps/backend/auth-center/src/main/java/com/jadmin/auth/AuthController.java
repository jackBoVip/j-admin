package com.jadmin.auth;

import com.jadmin.auth.application.AuthApplicationService;
import com.jadmin.auth.interfaces.dto.AuthDtos.CaptchaChallenge;
import com.jadmin.auth.interfaces.dto.AuthDtos.CaptchaVerifyRequest;
import com.jadmin.auth.interfaces.dto.AuthDtos.CaptchaVerifyResult;
import com.jadmin.auth.interfaces.dto.AuthDtos.CurrentUserResponse;
import com.jadmin.auth.interfaces.dto.AuthDtos.LoginRequest;
import com.jadmin.auth.interfaces.dto.AuthDtos.LoginResponse;
import com.jadmin.auth.interfaces.dto.AuthDtos.LogoutRequest;
import com.jadmin.auth.interfaces.dto.AuthDtos.PasswordResetCodeRequest;
import com.jadmin.auth.interfaces.dto.AuthDtos.PasswordResetCodeResponse;
import com.jadmin.auth.interfaces.dto.AuthDtos.PasswordResetConfirmRequest;
import com.jadmin.auth.interfaces.dto.AuthDtos.PasswordResetConfirmResponse;
import com.jadmin.auth.interfaces.dto.AuthDtos.PasswordResetVerifyRequest;
import com.jadmin.auth.interfaces.dto.AuthDtos.PasswordResetVerifyResponse;
import com.jadmin.auth.interfaces.dto.AuthDtos.RefreshTokenRequest;
import com.jadmin.auth.interfaces.dto.AuthDtos.RefreshTokenResponse;
import com.jadmin.common.web.ApiResponse;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
public class AuthController {

  private final AuthApplicationService authService;

  public AuthController(AuthApplicationService authService) {
    this.authService = authService;
  }

  @PostMapping("/captcha/challenge")
  public ApiResponse<CaptchaChallenge> requestCaptchaChallenge() {
    return ApiResponse.success(authService.requestCaptchaChallenge());
  }

  @PostMapping("/captcha/verify")
  public ApiResponse<CaptchaVerifyResult> verifyCaptcha(@RequestBody CaptchaVerifyRequest request) {
    return ApiResponse.success(authService.verifyCaptcha(request));
  }

  @PostMapping("/login")
  public ApiResponse<LoginResponse> login(@RequestBody LoginRequest request) {
    return ApiResponse.success(authService.login(request));
  }

  @PostMapping("/refresh")
  public ApiResponse<RefreshTokenResponse> refresh(@RequestBody RefreshTokenRequest request) {
    return ApiResponse.success(authService.refresh(request));
  }

  @PostMapping("/logout")
  public ApiResponse<Void> logout(
      @AuthenticationPrincipal Jwt jwt,
      @RequestBody(required = false) LogoutRequest request
  ) {
    authService.logout(jwt, request);
    return ApiResponse.success();
  }

  @PostMapping("/logout-all")
  public ApiResponse<Void> logoutAll(@AuthenticationPrincipal Jwt jwt) {
    authService.logoutAll(jwt);
    return ApiResponse.success();
  }

  @GetMapping("/current-user")
  public ApiResponse<CurrentUserResponse> currentUser(@AuthenticationPrincipal Jwt jwt) {
    return ApiResponse.success(authService.currentUser(jwt));
  }

  @PostMapping("/password-reset/code")
  public ApiResponse<PasswordResetCodeResponse> sendPasswordResetCode(
      @RequestBody PasswordResetCodeRequest request
  ) {
    return ApiResponse.success(authService.sendPasswordResetCode(request));
  }

  @PostMapping("/password-reset/verify")
  public ApiResponse<PasswordResetVerifyResponse> verifyPasswordResetCode(
      @RequestBody PasswordResetVerifyRequest request
  ) {
    return ApiResponse.success(authService.verifyPasswordResetCode(request));
  }

  @PostMapping("/password-reset/confirm")
  public ApiResponse<PasswordResetConfirmResponse> confirmPasswordReset(
      @RequestBody PasswordResetConfirmRequest request
  ) {
    return ApiResponse.success(authService.confirmPasswordReset(request));
  }
}
