package com.jadmin.auth.api;

/**
 * 统一维护认证中心对外接口路径常量。
 */
public final class AuthApiPaths {

  public static final String ROOT = "/auth";
  public static final String CAPTCHA_CHALLENGE = "/captcha/challenge";
  public static final String CAPTCHA_VERIFY = "/captcha/verify";
  public static final String LOGIN_CHALLENGE = "/login/challenge";
  public static final String LOGIN = "/login";
  public static final String REFRESH = "/refresh";
  public static final String LOGOUT = "/logout";
  public static final String LOGOUT_ALL = "/logout-all";
  public static final String CURRENT_USER = "/current-user";
  public static final String PASSWORD_RESET_CODE = "/password-reset/code";
  public static final String PASSWORD_RESET_VERIFY = "/password-reset/verify";
  public static final String PASSWORD_RESET_CONFIRM = "/password-reset/confirm";

  private AuthApiPaths() {
  }
}
