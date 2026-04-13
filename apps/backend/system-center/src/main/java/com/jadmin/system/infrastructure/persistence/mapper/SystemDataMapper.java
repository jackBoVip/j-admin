package com.jadmin.system.infrastructure.persistence.mapper;

import com.jadmin.system.infrastructure.persistence.model.SystemAuditLogRow;
import com.jadmin.system.infrastructure.persistence.model.SystemDictionaryItemRow;
import com.jadmin.system.infrastructure.persistence.model.SystemLoginLogRow;
import com.jadmin.system.infrastructure.persistence.model.SystemOperLogRow;
import java.util.List;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

/**
 * 系统中心读模型 Mapper。
 */
@Mapper
public interface SystemDataMapper {

  @Select("""
      SELECT
        item_value AS value,
        item_label AS label
      FROM system_dict_item
      WHERE tenant_id = #{tenantId}
        AND type_code = #{dictType}
        AND status = 1
      ORDER BY sort_order, id
      """)
  List<SystemDictionaryItemRow> selectDictItems(
      @Param("tenantId") String tenantId,
      @Param("dictType") String dictType
  );

  @Select("""
      SELECT
        CAST(id AS CHAR) AS id,
        account,
        source_ip AS source_ip,
        success
      FROM system_login_log
      WHERE tenant_id = #{tenantId}
      ORDER BY created_at DESC, id DESC
      LIMIT 100
      """)
  List<SystemLoginLogRow> selectLatestLoginLogs(@Param("tenantId") String tenantId);

  @Select("""
      SELECT
        CAST(id AS CHAR) AS id,
        action,
        operator_account AS operator,
        success
      FROM system_oper_log
      WHERE tenant_id = #{tenantId}
      ORDER BY created_at DESC, id DESC
      LIMIT 100
      """)
  List<SystemOperLogRow> selectLatestOperLogs(@Param("tenantId") String tenantId);

  @Select("""
      SELECT
        CAST(id AS CHAR) AS id,
        action,
        operator_account AS operator,
        success
      FROM system_audit_log
      WHERE tenant_id = #{tenantId}
      ORDER BY created_at DESC, id DESC
      LIMIT 100
      """)
  List<SystemAuditLogRow> selectLatestAuditLogs(@Param("tenantId") String tenantId);
}
