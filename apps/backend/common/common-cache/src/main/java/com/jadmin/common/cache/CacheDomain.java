package com.jadmin.common.cache;

/**
 * 定义缓存键所属的业务域。
 */

public enum CacheDomain {
  IAM_USER,
  IAM_MENUS,
  IAM_PERMISSIONS,
  IAM_DEPT_TREE,
  SYSTEM_DICT,
  AUTH_CAPTCHA,
  AUTH_RESET_CODE,
  AUTH_LOGIN_FAIL,
  AUTH_REVOKED_SESSION,
  AUTH_REFRESH_TOKEN
}
