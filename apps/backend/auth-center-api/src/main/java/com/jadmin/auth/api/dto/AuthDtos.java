package com.jadmin.auth.api.dto;

import java.util.List;

/**
 * 归档认证中心对外请求与响应 DTO。
 */
public final class AuthDtos {

  private AuthDtos() {
  }

  public record LoginCredentialChallenge(String keyId, String publicKey, String expiresAt) {
  }

  public record LoginCredentialEnvelope(String encryptedKey, String iv, String ciphertext) {
  }

  public record LoginRequest(
      String account,
      String provider,
      String password,
      String captchaId,
      String credentialKeyId,
      LoginCredentialEnvelope credentialEnvelope
  ) {
  }

  public record RefreshTokenRequest(String refreshToken) {
  }

  public record LogoutRequest(String refreshToken) {
  }

  public record CaptchaVerifyRequest(String challengeId, int value) {
  }

  public record PasswordResetCodeRequest(String account) {
  }

  public record PasswordResetVerifyRequest(String account, String code) {
  }

  public record PasswordResetConfirmRequest(String account, String code, String password) {
  }

  public record CaptchaChallenge(
      String id,
      int width,
      int height,
      int pieceSize,
      int pieceY,
      int targetX,
      int tolerance,
      int seed,
      String status
  ) {
  }

  public record CaptchaVerifyResult(CaptchaChallenge challenge, boolean verified) {
  }

  public record UserView(String id, String name, List<String> roles) {

    public UserView {
      roles = List.copyOf(roles);
    }
  }

  public record AuthSession(
      String account,
      String provider,
      UserView user,
      List<String> permissions,
      String authenticatedAt,
      String tenantId,
      String userId,
      String sessionId,
      String displayName
  ) {

    public AuthSession {
      permissions = List.copyOf(permissions);
    }
  }

  public record AuthTokens(String accessToken, String refreshToken, String tokenType, String expiresAt) {
  }

  public record LoginResponse(AuthSession session, AuthTokens tokens) {
  }

  public record RefreshTokenResponse(AuthTokens tokens) {
  }

  public record CurrentUserResponse(AuthSession session) {
  }

  public record PasswordResetCodeResponse(
      String account,
      int cooldownSeconds,
      String maskedDestination,
      String demoCode
  ) {
  }

  public record PasswordResetVerifyResponse(String account) {
  }

  public record PasswordResetConfirmResponse(String account, String updatedAt) {
  }
}
