package com.jadmin.system.infrastructure;

import com.jadmin.system.infrastructure.persistence.mapper.SystemLogWriteMapper;
import org.springframework.stereotype.Component;

/**
 * 预留系统日志统一写入口，便于后续扩展操作与审计埋点。
 */
@Component
public class SystemLogWriteRepository {

  private final SystemLogWriteMapper systemLogWriteMapper;

  public SystemLogWriteRepository(SystemLogWriteMapper systemLogWriteMapper) {
    this.systemLogWriteMapper = systemLogWriteMapper;
  }

  public void appendOperLog(
      String tenantId,
      String action,
      String operatorAccount,
      boolean success,
      String detailJson
  ) {
    systemLogWriteMapper.insertOperLog(tenantId, action, operatorAccount, success, detailJson);
  }

  public void appendAuditLog(
      String tenantId,
      String action,
      String operatorAccount,
      boolean success,
      String detailJson
  ) {
    systemLogWriteMapper.insertAuditLog(tenantId, action, operatorAccount, success, detailJson);
  }
}
