package com.jadmin.common.mybatis;

import java.util.List;

/**
 * 定义 MyBatis 多租户隔离的基座约定集合。
 */

public final class MybatisIsolationConventions {

  private MybatisIsolationConventions() {
  }

  /**
   * 返回必须出现在核心表中的隔离字段。
   *
   * @return 必填隔离字段列表
   */

  public static List<String> mandatoryColumns() {
    return List.of("tenant_id", "created_at", "updated_at");
  }

  /**
   * 返回系统支持的数据权限范围枚举值。
   *
   * @return 数据权限范围列表
   */

  public static List<String> mandatoryDataScopes() {
    return List.of("ALL", "DEPT", "DEPT_AND_CHILD", "SELF", "CUSTOM_DEPT", "TENANT");
  }
}
