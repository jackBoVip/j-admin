package com.jadmin.system.api;

/**
 * 统一维护系统中心对外接口路径常量。
 */
public final class SystemApiPaths {

  public static final String ROOT = "/system";
  public static final String DICTS = "/dicts/{dictType}";
  public static final String AUDIT_LOGS = "/audit-logs";
  public static final String LOGIN_LOGS = "/login-logs";
  public static final String OPER_LOGS = "/oper-logs";

  private SystemApiPaths() {
  }
}
