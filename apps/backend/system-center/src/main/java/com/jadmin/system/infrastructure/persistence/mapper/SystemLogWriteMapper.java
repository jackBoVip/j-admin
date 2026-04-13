package com.jadmin.system.infrastructure.persistence.mapper;

import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

/**
 * 系统日志写模型 Mapper，为后续统一审计落库提供扩展点。
 */
@Mapper
public interface SystemLogWriteMapper {

  @Insert("""
      INSERT INTO system_oper_log (
        tenant_id,
        action,
        operator_account,
        success,
        detail_json
      ) VALUES (
        #{tenantId},
        #{action},
        #{operatorAccount},
        #{success},
        CAST(#{detailJson} AS JSON)
      )
      """)
  int insertOperLog(
      @Param("tenantId") String tenantId,
      @Param("action") String action,
      @Param("operatorAccount") String operatorAccount,
      @Param("success") boolean success,
      @Param("detailJson") String detailJson
  );

  @Insert("""
      INSERT INTO system_audit_log (
        tenant_id,
        action,
        operator_account,
        success,
        detail_json
      ) VALUES (
        #{tenantId},
        #{action},
        #{operatorAccount},
        #{success},
        CAST(#{detailJson} AS JSON)
      )
      """)
  int insertAuditLog(
      @Param("tenantId") String tenantId,
      @Param("action") String action,
      @Param("operatorAccount") String operatorAccount,
      @Param("success") boolean success,
      @Param("detailJson") String detailJson
  );
}
