package com.jadmin.common.mybatis;

import java.util.List;

public final class MybatisIsolationConventions {

  private MybatisIsolationConventions() {
  }

  public static List<String> mandatoryColumns() {
    return List.of("tenant_id", "created_at", "updated_at");
  }

  public static List<String> mandatoryDataScopes() {
    return List.of("ALL", "DEPT", "DEPT_AND_CHILD", "SELF", "CUSTOM_DEPT", "TENANT");
  }
}
