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

/**
 * 对外提供认证子应用的 HTTP 接口编排。
 */

@RestController
@RequestMapping("/auth")
public class AuthController {

  private final AuthApplicationService authService;

  public AuthController(AuthApplicationService authService) {
    this.authService = authService;
  }

  /**
   * 创建滑块验证码挑战。
   *
   * @return 验证码挑战
   */

  @PostMapping("/captcha/challenge")
  public ApiResponse<CaptchaChallenge> requestCaptchaChallenge() {
    return ApiResponse.success(authService.requestCaptchaChallenge());
  }

  /**
   * 校验滑块验证码结果。
   *
   * @param request 验证码校验请求
   * @return 验证码校验结果
   */

  @PostMapping("/captcha/verify")
  public ApiResponse<CaptchaVerifyResult> verifyCaptcha(@RequestBody CaptchaVerifyRequest request) {
    return ApiResponse.success(authService.verifyCaptcha(request));
  }

  /**
   * 执行账号登录并签发令牌。
   *
   * @param request 登录请求
   * @return 登录结果
   */

  @PostMapping("/login")
  public ApiResponse<LoginResponse> login(@RequestBody LoginRequest request) {
    return ApiResponse.success(authService.login(request));
  }

  /**
   * 使用刷新令牌续签会话令牌。
   *
   * @param request 刷新令牌请求
   * @return 刷新结果
   */

  @PostMapping("/refresh")
  public ApiResponse<RefreshTokenResponse> refresh(@RequestBody RefreshTokenRequest request) {
    return ApiResponse.success(authService.refresh(request));
  }

  /**
   * 注销当前会话，可选同时失效刷新令牌。
   *
   * @param jwt 当前访问令牌
   * @param request 注销请求
   * @return 空成功响应
   */

  @PostMapping("/logout")
  public ApiResponse<Void> logout(
      @AuthenticationPrincipal Jwt jwt,
      @RequestBody(required = false) LogoutRequest request
  ) {
    authService.logout(jwt, request);
    return ApiResponse.success();
  }

  /**
   * 注销当前账号下全部会话。
   *
   * @param jwt 当前访问令牌
   * @return 空成功响应
   */

  @PostMapping("/logout-all")
  public ApiResponse<Void> logoutAll(@AuthenticationPrincipal Jwt jwt) {
    authService.logoutAll(jwt);
    return ApiResponse.success();
  }

  /**
   * 返回当前会话用户信息。
   *
   * @param jwt 当前访问令牌
   * @return 当前用户信息
   */

  @GetMapping("/current-user")
  public ApiResponse<CurrentUserResponse> currentUser(@AuthenticationPrincipal Jwt jwt) {
    return ApiResponse.success(authService.currentUser(jwt));
  }

  /**
   * 发送密码重置验证码。
   *
   * @param request 密码重置验证码请求
   * @return 发送结果
   */

  @PostMapping("/password-reset/code")
  public ApiResponse<PasswordResetCodeResponse> sendPasswordResetCode(
      @RequestBody PasswordResetCodeRequest request
  ) {
    return ApiResponse.success(authService.sendPasswordResetCode(request));
  }

  /**
   * 校验密码重置验证码。
   *
   * @param request 密码重置验证码校验请求
   * @return 校验结果
   */

  @PostMapping("/password-reset/verify")
  public ApiResponse<PasswordResetVerifyResponse> verifyPasswordResetCode(
      @RequestBody PasswordResetVerifyRequest request
  ) {
    return ApiResponse.success(authService.verifyPasswordResetCode(request));
  }

  /**
   * 确认并执行密码重置。
   *
   * @param request 密码重置确认请求
   * @return 重置结果
   */

  @PostMapping("/password-reset/confirm")
  public ApiResponse<PasswordResetConfirmResponse> confirmPasswordReset(
      @RequestBody PasswordResetConfirmRequest request
  ) {
    return ApiResponse.success(authService.confirmPasswordReset(request));
  }
}
