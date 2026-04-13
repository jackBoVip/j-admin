package com.jadmin.auth;

import com.jadmin.auth.application.AuthApplicationService;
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
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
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
@RequestMapping(AuthApiPaths.ROOT)
@Tag(name = "Auth Center", description = "认证中心接口")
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

  @Operation(summary = "创建滑块验证码挑战")
  @PostMapping(AuthApiPaths.CAPTCHA_CHALLENGE)
  public ApiResponse<CaptchaChallenge> requestCaptchaChallenge() {
    return ApiResponse.success(authService.requestCaptchaChallenge());
  }

  /**
   * 校验滑块验证码结果。
   *
   * @param request 验证码校验请求
   * @return 验证码校验结果
   */

  @Operation(summary = "校验滑块验证码")
  @PostMapping(AuthApiPaths.CAPTCHA_VERIFY)
  public ApiResponse<CaptchaVerifyResult> verifyCaptcha(@RequestBody CaptchaVerifyRequest request) {
    return ApiResponse.success(authService.verifyCaptcha(request));
  }

  /**
   * 下发用于前端加密登录凭证的公钥挑战。
   *
   * @return 登录凭证公钥挑战
   */
  @Operation(summary = "获取登录公钥挑战")
  @GetMapping(AuthApiPaths.LOGIN_CHALLENGE)
  public ApiResponse<LoginCredentialChallenge> requestLoginCredentialChallenge() {
    return ApiResponse.success(authService.requestLoginCredentialChallenge());
  }

  /**
   * 执行账号登录并签发令牌。
   *
   * @param request 登录请求
   * @return 登录结果
   */

  @Operation(summary = "账号密码登录")
  @PostMapping(AuthApiPaths.LOGIN)
  public ApiResponse<LoginResponse> login(
      @RequestBody LoginRequest request,
      HttpServletRequest servletRequest
  ) {
    return ApiResponse.success(authService.login(request, resolveClientIp(servletRequest)));
  }

  /**
   * 使用刷新令牌续签会话令牌。
   *
   * @param request 刷新令牌请求
   * @return 刷新结果
   */

  @Operation(summary = "刷新令牌")
  @PostMapping(AuthApiPaths.REFRESH)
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

  @Operation(summary = "注销当前会话")
  @PostMapping(AuthApiPaths.LOGOUT)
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

  @Operation(summary = "注销全部会话")
  @PostMapping(AuthApiPaths.LOGOUT_ALL)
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

  @Operation(summary = "获取当前用户")
  @GetMapping(AuthApiPaths.CURRENT_USER)
  public ApiResponse<CurrentUserResponse> currentUser(@AuthenticationPrincipal Jwt jwt) {
    return ApiResponse.success(authService.currentUser(jwt));
  }

  /**
   * 发送密码重置验证码。
   *
   * @param request 密码重置验证码请求
   * @return 发送结果
   */

  @Operation(summary = "发送密码重置验证码")
  @PostMapping(AuthApiPaths.PASSWORD_RESET_CODE)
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

  @Operation(summary = "校验密码重置验证码")
  @PostMapping(AuthApiPaths.PASSWORD_RESET_VERIFY)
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

  @Operation(summary = "确认密码重置")
  @PostMapping(AuthApiPaths.PASSWORD_RESET_CONFIRM)
  public ApiResponse<PasswordResetConfirmResponse> confirmPasswordReset(
      @RequestBody PasswordResetConfirmRequest request
  ) {
    return ApiResponse.success(authService.confirmPasswordReset(request));
  }

  private String resolveClientIp(HttpServletRequest request) {
    String forwardedFor = trimToNull(request.getHeader("X-Forwarded-For"));
    if (forwardedFor != null) {
      int commaIndex = forwardedFor.indexOf(',');
      return commaIndex >= 0 ? forwardedFor.substring(0, commaIndex).trim() : forwardedFor;
    }

    String realIp = trimToNull(request.getHeader("X-Real-IP"));
    if (realIp != null) {
      return realIp;
    }

    return trimToNull(request.getRemoteAddr());
  }

  private String trimToNull(String value) {
    if (value == null || value.isBlank()) {
      return null;
    }
    return value.trim();
  }
}
