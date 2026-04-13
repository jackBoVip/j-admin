package com.jadmin.auth.infrastructure;

import com.jadmin.auth.infrastructure.persistence.mapper.SystemLoginLogWriteMapper;
import org.springframework.stereotype.Component;

/**
 * 写入共享登录日志事实表。
 */
@Component
public class LoginLogRepository {

  private final SystemLoginLogWriteMapper loginLogWriteMapper;

  public LoginLogRepository(SystemLoginLogWriteMapper loginLogWriteMapper) {
    this.loginLogWriteMapper = loginLogWriteMapper;
  }

  /**
   * 记录登录成功日志。
   *
   * @param tenantId 租户 ID
   * @param account 登录账号
   * @param userId 用户 ID
   * @param sourceIp 来源 IP
   */
  public void recordSuccess(String tenantId, String account, String userId, String sourceIp) {
    loginLogWriteMapper.insert(tenantId, account, userId, normalizeSourceIp(sourceIp), true, null);
  }

  /**
   * 记录登录失败日志。
   *
   * @param tenantId 租户 ID
   * @param account 登录账号
   * @param userId 用户 ID
   * @param sourceIp 来源 IP
   * @param failureReason 失败原因
   */
  public void recordFailure(
      String tenantId,
      String account,
      String userId,
      String sourceIp,
      String failureReason
  ) {
    loginLogWriteMapper.insert(tenantId, account, userId, normalizeSourceIp(sourceIp), false, failureReason);
  }

  private String normalizeSourceIp(String sourceIp) {
    if (sourceIp == null || sourceIp.isBlank()) {
      return "unknown";
    }
    return sourceIp.trim();
  }
}
