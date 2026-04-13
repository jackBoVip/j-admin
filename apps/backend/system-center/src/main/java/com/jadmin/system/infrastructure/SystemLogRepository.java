package com.jadmin.system.infrastructure;

import com.jadmin.system.infrastructure.persistence.mapper.SystemDataMapper;
import com.jadmin.system.api.dto.AuditLogItem;
import com.jadmin.system.api.dto.LoginLogItem;
import com.jadmin.system.api.dto.OperLogItem;
import java.util.List;
import org.springframework.stereotype.Component;

/**
 * 提供系统日志读模型查询能力。
 */
@Component
public class SystemLogRepository {

  private final SystemDataMapper systemDataMapper;

  public SystemLogRepository(SystemDataMapper systemDataMapper) {
    this.systemDataMapper = systemDataMapper;
  }

  /**
   * 查询最近 100 条登录日志。
   *
   * @param tenantId 租户 ID
   * @return 登录日志
   */
  public List<LoginLogItem> findLatestLoginLogs(String tenantId) {
    return systemDataMapper.selectLatestLoginLogs(tenantId).stream()
        .map(row -> new LoginLogItem(row.getId(), row.getAccount(), row.getSourceIp(), row.isSuccess()))
        .toList();
  }

  /**
   * 查询最近 100 条操作日志。
   *
   * @param tenantId 租户 ID
   * @return 操作日志
   */
  public List<OperLogItem> findLatestOperLogs(String tenantId) {
    return systemDataMapper.selectLatestOperLogs(tenantId).stream()
        .map(row -> new OperLogItem(row.getId(), row.getAction(), row.getOperator(), row.isSuccess()))
        .toList();
  }

  /**
   * 查询最近 100 条审计日志。
   *
   * @param tenantId 租户 ID
   * @return 审计日志
   */
  public List<AuditLogItem> findLatestAuditLogs(String tenantId) {
    return systemDataMapper.selectLatestAuditLogs(tenantId).stream()
        .map(row -> new AuditLogItem(row.getId(), row.getAction(), row.getOperator(), row.isSuccess()))
        .toList();
  }
}
