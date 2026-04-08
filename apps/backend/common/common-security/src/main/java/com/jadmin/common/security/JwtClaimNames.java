package com.jadmin.common.security;

/**
 * 统一维护 JWT 令牌中的业务声明名称常量。
 */

public final class JwtClaimNames {

  /** 租户ID声明名。 */

  public static final String TENANT_ID = "tenant_id";
  /** 显示名称声明名。 */

  public static final String DISPLAY_NAME = "display_name";
  /** 会话ID声明名。 */

  public static final String SESSION_ID = "sid";
  /** 权限集合声明名。 */

  public static final String PERMISSIONS = "permissions";
  /** 用户名声明名。 */

  public static final String USERNAME = "username";
  /** 账号声明名。 */

  public static final String ACCOUNT = "account";
  /** 令牌版本声明名。 */

  public static final String TOKEN_VERSION = "ver";
  /** 角色集合声明名。 */

  public static final String ROLES = "roles";

  private JwtClaimNames() {
  }
}
