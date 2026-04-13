package com.jadmin.auth.application;

import com.jadmin.auth.api.dto.AuthDtos.AuthSession;
import com.jadmin.auth.api.dto.AuthDtos.AuthTokens;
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
import com.jadmin.auth.api.dto.AuthDtos.UserView;
import com.jadmin.auth.api.error.AuthErrorCode;
import com.jadmin.auth.domain.model.AuthUser;
import com.jadmin.auth.domain.model.CaptchaStatus;
import com.jadmin.auth.domain.model.LoginCredentialPayload;
import com.jadmin.auth.domain.model.PasswordResetCodePayload;
import com.jadmin.auth.domain.model.RefreshSession;
import com.jadmin.auth.infrastructure.AuthUserRepository;
import com.jadmin.auth.infrastructure.CaptchaStore;
import com.jadmin.auth.infrastructure.JwtTokenService;
import com.jadmin.auth.infrastructure.LoginLogRepository;
import com.jadmin.auth.infrastructure.LoginCredentialCryptoService;
import com.jadmin.auth.infrastructure.LoginFailTracker;
import com.jadmin.auth.infrastructure.PasswordResetCodeStore;
import com.jadmin.auth.infrastructure.RefreshTokenStore;
import com.jadmin.auth.infrastructure.RevokedSessionStore;
import com.jadmin.common.security.CurrentUser;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;

/**
 * 编排认证子应用的登录、续签、登出与密码重置业务流程。
 */

@Service
public class AuthApplicationService {

  private static final int CAPTCHA_WIDTH = 320;
  private static final int CAPTCHA_HEIGHT = 176;
  private static final int CAPTCHA_PIECE_SIZE = 54;
  private static final int CAPTCHA_TOLERANCE = 6;
  private static final String DEMO_RESET_CODE = "246810";

  private final AuthUserRepository authUserRepository;
  private final CaptchaStore captchaStore;
  private final LoginCredentialCryptoService loginCredentialCryptoService;
  private final LoginFailTracker loginFailTracker;
  private final LoginLogRepository loginLogRepository;
  private final PasswordResetCodeStore passwordResetCodeStore;
  private final RefreshTokenStore refreshTokenStore;
  private final RevokedSessionStore revokedSessionStore;
  private final JwtTokenService jwtTokenService;
  private final PasswordEncoder passwordEncoder;

  public AuthApplicationService(
      AuthUserRepository authUserRepository,
      CaptchaStore captchaStore,
      LoginCredentialCryptoService loginCredentialCryptoService,
      LoginFailTracker loginFailTracker,
      LoginLogRepository loginLogRepository,
      PasswordResetCodeStore passwordResetCodeStore,
      RefreshTokenStore refreshTokenStore,
      RevokedSessionStore revokedSessionStore,
      JwtTokenService jwtTokenService,
      PasswordEncoder passwordEncoder
  ) {
    this.authUserRepository = authUserRepository;
    this.captchaStore = captchaStore;
    this.loginCredentialCryptoService = loginCredentialCryptoService;
    this.loginFailTracker = loginFailTracker;
    this.loginLogRepository = loginLogRepository;
    this.passwordResetCodeStore = passwordResetCodeStore;
    this.refreshTokenStore = refreshTokenStore;
    this.revokedSessionStore = revokedSessionStore;
    this.jwtTokenService = jwtTokenService;
    this.passwordEncoder = passwordEncoder;
  }

  /**
   * 生成并保存滑块验证码挑战。
   *
   * @return 验证码挑战
   */

  public CaptchaChallenge requestCaptchaChallenge() {
    CaptchaChallenge challenge = new CaptchaChallenge(
        "captcha-" + UUID.randomUUID(),
        CAPTCHA_WIDTH,
        CAPTCHA_HEIGHT,
        CAPTCHA_PIECE_SIZE,
        38 + ThreadLocalRandom.current().nextInt(52),
        112 + ThreadLocalRandom.current().nextInt(118),
        CAPTCHA_TOLERANCE,
        ThreadLocalRandom.current().nextInt(9_999_999),
        CaptchaStatus.IDLE.apiValue()
    );
    captchaStore.save(challenge);
    return challenge;
  }

  /**
   * 校验滑块验证码并更新挑战状态。
   *
   * @param request 验证码校验请求
   * @return 验证码校验结果
   */

  public CaptchaVerifyResult verifyCaptcha(CaptchaVerifyRequest request) {
    CaptchaChallenge challenge = captchaStore.find(request.challengeId());
    if (challenge == null) {
      throw AuthErrorCode.CAPTCHA_FAILED.exception();
    }

    boolean verified = Math.abs(request.value() - challenge.targetX()) <= challenge.tolerance();
    CaptchaChallenge next = new CaptchaChallenge(
        challenge.id(),
        challenge.width(),
        challenge.height(),
        challenge.pieceSize(),
        challenge.pieceY(),
        challenge.targetX(),
        challenge.tolerance(),
        challenge.seed(),
        CaptchaStatus.fromVerification(verified).apiValue()
    );
    captchaStore.save(next);
    return new CaptchaVerifyResult(next, verified);
  }

  /**
   * 返回一个用于前端加密登录账号密码的短时效公钥挑战。
   *
   * @return 公钥挑战
   */
  public LoginCredentialChallenge requestLoginCredentialChallenge() {
    return loginCredentialCryptoService.issueChallenge();
  }

  /**
   * 验证账号凭据并创建认证会话。
   *
   * @param request 登录请求
   * @return 登录结果
   */

  public LoginResponse login(LoginRequest request, String sourceIp) {
    LoginCredentialPayload credential = loginCredentialCryptoService.resolve(request);
    CaptchaChallenge challenge = captchaStore.find(credential.captchaId());
    if (challenge == null || !CaptchaStatus.VERIFIED.apiValue().equals(challenge.status())) {
      throw AuthErrorCode.CAPTCHA_PENDING.exception();
    }

    String account = normalizeAccount(credential.account());
    String tenantId = AuthUserRepository.DEFAULT_TENANT_ID;
    if (loginFailTracker.count(tenantId, account) >= 5) {
      loginLogRepository.recordFailure(tenantId, account, null, sourceIp, "accountLocked");
      throw AuthErrorCode.ACCOUNT_LOCKED.exception();
    }

    AuthUser user = authUserRepository.findByAccount(account).orElse(null);
    if (user == null || !passwordEncoder.matches(credential.password(), user.passwordHash())) {
      loginFailTracker.increment(tenantId, account);
      loginLogRepository.recordFailure(
          tenantId,
          account,
          user == null ? null : user.userId(),
          sourceIp,
          "invalidCredentials"
      );
      throw AuthErrorCode.INVALID_CREDENTIALS.exception();
    }

    loginFailTracker.clear(tenantId, account);
    AuthSession session = buildSession(
        user,
        normalizeProvider(credential.provider()),
        "sid-" + UUID.randomUUID(),
        Instant.now()
    );
    AuthTokens tokens = jwtTokenService.issueTokens(session, user.tokenVersion());
    refreshTokenStore.store(tokens.refreshToken(), new RefreshSession(session, user.tokenVersion()), jwtTokenService.refreshTokenTtl());
    loginLogRepository.recordSuccess(user.tenantId(), user.account(), user.userId(), sourceIp);
    return new LoginResponse(session, tokens);
  }

  /**
   * 校验刷新令牌后签发新令牌。
   *
   * @param request 刷新令牌请求
   * @return 刷新结果
   */

  public RefreshTokenResponse refresh(RefreshTokenRequest request) {
    RefreshSession refreshSession = refreshTokenStore.find(request.refreshToken());
    if (refreshSession == null) {
      throw AuthErrorCode.TOKEN_EXPIRED.exception();
    }

    AuthUser user = authUserRepository.findByAccount(
        refreshSession.session().tenantId(),
        refreshSession.session().account()
    ).orElse(null);
    if (user == null) {
      throw AuthErrorCode.INVALID_CREDENTIALS.exception();
    }

    if (user.tokenVersion() != refreshSession.tokenVersion()) {
      refreshTokenStore.delete(request.refreshToken());
      throw AuthErrorCode.TOKEN_EXPIRED.exception();
    }

    AuthSession session = buildSession(
        user,
        refreshSession.session().provider(),
        refreshSession.session().sessionId(),
        Instant.now()
    );
    AuthTokens tokens = jwtTokenService.issueTokens(session, user.tokenVersion());
    refreshTokenStore.delete(request.refreshToken());
    refreshTokenStore.store(tokens.refreshToken(), new RefreshSession(session, user.tokenVersion()), jwtTokenService.refreshTokenTtl());
    return new RefreshTokenResponse(tokens);
  }

  /**
   * 将访问令牌声明转换为当前会话视图。
   *
   * @param jwt 当前访问令牌
   * @return 当前用户响应
   */

  public CurrentUserResponse currentUser(Jwt jwt) {
    CurrentUser currentUser = CurrentUser.fromJwt(jwt);
    Instant issuedAt = jwt.getIssuedAt();
    AuthSession session = new AuthSession(
        currentUser.account(),
        "password",
        new UserView(currentUser.userId(), currentUser.displayName(), currentUser.roles()),
        currentUser.permissions(),
        issuedAt == null ? Instant.now().toString() : issuedAt.toString(),
        currentUser.tenantId(),
        currentUser.userId(),
        currentUser.sessionId(),
        currentUser.displayName()
    );
    return new CurrentUserResponse(session);
  }

  /**
   * 注销当前会话并按需失效刷新令牌。
   *
   * @param jwt 当前访问令牌
   * @param request 注销请求
   */

  public void logout(Jwt jwt, LogoutRequest request) {
    CurrentUser currentUser = CurrentUser.fromJwt(jwt);
    revokedSessionStore.revoke(currentUser.sessionId(), remainingTtl(jwt));
    if (request != null && request.refreshToken() != null && !request.refreshToken().isBlank()) {
      refreshTokenStore.delete(request.refreshToken());
    }
  }

  /**
   * 使当前账号全部会话失效。
   *
   * @param jwt 当前访问令牌
   */

  public void logoutAll(Jwt jwt) {
    CurrentUser currentUser = CurrentUser.fromJwt(jwt);
    authUserRepository.findByAccount(currentUser.tenantId(), currentUser.account())
        .map(AuthUser::withIncrementedTokenVersion)
        .ifPresent(authUserRepository::save);
    revokedSessionStore.revoke(currentUser.sessionId(), remainingTtl(jwt));
  }

  /**
   * 生成并保存密码重置验证码。
   *
   * @param request 密码重置验证码请求
   * @return 发送结果
   */

  public PasswordResetCodeResponse sendPasswordResetCode(PasswordResetCodeRequest request) {
    AuthUser user = authUserRepository.findByAccount(normalizeAccount(request.account()))
        .orElseThrow(() -> AuthErrorCode.ACCOUNT_NOT_FOUND.exception());

    passwordResetCodeStore.save(
        user.tenantId(),
        user.account(),
        new PasswordResetCodePayload(DEMO_RESET_CODE, Instant.now().plus(5, ChronoUnit.MINUTES))
    );
    return new PasswordResetCodeResponse(user.account(), 60, "138****0000", DEMO_RESET_CODE);
  }

  /**
   * 校验密码重置验证码的有效性。
   *
   * @param request 密码重置验证码校验请求
   * @return 校验结果
   */

  public PasswordResetVerifyResponse verifyPasswordResetCode(PasswordResetVerifyRequest request) {
    AuthUser user = authUserRepository.findByAccount(normalizeAccount(request.account()))
        .orElseThrow(() -> AuthErrorCode.ACCOUNT_NOT_FOUND.exception());

    PasswordResetCodePayload payload = passwordResetCodeStore.find(user.tenantId(), user.account());
    if (payload == null || payload.expiresAt().isBefore(Instant.now()) || !payload.code().equals(request.code())) {
      throw AuthErrorCode.CODE_INVALID.exception();
    }

    return new PasswordResetVerifyResponse(user.account());
  }

  /**
   * 校验验证码后更新账号密码并提升令牌版本。
   *
   * @param request 密码重置确认请求
   * @return 重置结果
   */

  public PasswordResetConfirmResponse confirmPasswordReset(PasswordResetConfirmRequest request) {
    PasswordResetVerifyResponse verified = verifyPasswordResetCode(
        new PasswordResetVerifyRequest(request.account(), request.code())
    );
    AuthUser user = authUserRepository.findByAccount(verified.account())
        .orElseThrow(() -> AuthErrorCode.ACCOUNT_NOT_FOUND.exception());

    authUserRepository.save(
        user.withPasswordHash(passwordEncoder.encode(request.password())).withIncrementedTokenVersion()
    );
    passwordResetCodeStore.delete(user.tenantId(), user.account());
    return new PasswordResetConfirmResponse(verified.account(), Instant.now().toString());
  }

  private AuthSession buildSession(AuthUser user, String provider, String sessionId, Instant authenticatedAt) {
    return new AuthSession(
        user.account(),
        provider,
        new UserView(user.userId(), user.displayName(), user.roles()),
        user.permissions(),
        authenticatedAt.toString(),
        user.tenantId(),
        user.userId(),
        sessionId,
        user.displayName()
    );
  }

  private String normalizeAccount(String account) {
    return account == null ? "" : account.trim().toLowerCase(Locale.ROOT);
  }

  private String normalizeProvider(String provider) {
    return provider == null || provider.isBlank() ? "password" : provider;
  }

  private Duration remainingTtl(Jwt jwt) {
    Instant expiresAt = jwt.getExpiresAt();
    if (expiresAt == null) {
      return Duration.ZERO;
    }
    return Duration.between(Instant.now(), expiresAt);
  }
}
