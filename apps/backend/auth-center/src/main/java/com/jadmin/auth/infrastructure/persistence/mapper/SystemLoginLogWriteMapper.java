package com.jadmin.auth.infrastructure.persistence.mapper;

import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

/**
 * 登录日志写入 Mapper。
 */
@Mapper
public interface SystemLoginLogWriteMapper {

  @Insert("""
      INSERT INTO system_login_log (
        tenant_id,
        account,
        user_id,
        source_ip,
        success,
        failure_reason,
        created_at,
        updated_at
      ) VALUES (
        #{tenantId},
        #{account},
        #{userId},
        #{sourceIp},
        #{success},
        #{failureReason},
        CURRENT_TIMESTAMP(3),
        CURRENT_TIMESTAMP(3)
      )
      """)
  int insert(
      @Param("tenantId") String tenantId,
      @Param("account") String account,
      @Param("userId") String userId,
      @Param("sourceIp") String sourceIp,
      @Param("success") boolean success,
      @Param("failureReason") String failureReason
  );
}
