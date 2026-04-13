package com.jadmin.auth.infrastructure;

import com.jadmin.auth.domain.model.AuthUser;
import com.jadmin.auth.infrastructure.persistence.mapper.AuthUserMapper;
import com.jadmin.auth.infrastructure.persistence.model.AuthUserRow;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Component;

/**
 * 提供认证用户的 MyBatis 仓储实现。
 */
@Component
public class AuthUserRepository {

  public static final String DEFAULT_TENANT_ID = "tenant-default";

  private final AuthUserMapper authUserMapper;

  public AuthUserRepository(AuthUserMapper authUserMapper) {
    this.authUserMapper = authUserMapper;
  }

  /**
   * 按默认租户和账号查询认证用户。
   *
   * @param account 账号
   * @return 认证用户
   */
  public Optional<AuthUser> findByAccount(String account) {
    return findByAccount(DEFAULT_TENANT_ID, account);
  }

  /**
   * 按租户和账号查询认证用户。
   *
   * @param tenantId 租户 ID
   * @param account 账号
   * @return 认证用户
   */
  public Optional<AuthUser> findByAccount(String tenantId, String account) {
    AuthUserRow row = authUserMapper.selectByTenantAndAccount(tenantId, account);
    if (row == null) {
      return Optional.empty();
    }

    List<String> roles = authUserMapper.selectRoleCodes(row.getId(), row.getTenantId());
    List<String> permissions = authUserMapper.selectPermissionCodes(row.getId(), row.getTenantId());
    return Optional.of(new AuthUser(
        row.getUserId(),
        row.getTenantId(),
        row.getAccount(),
        row.getDisplayName(),
        row.getPasswordHash(),
        roles,
        permissions,
        row.getTokenVersion()
    ));
  }

  /**
   * 更新用户快照中的密码与令牌版本信息。
   *
   * @param user 用户快照
   */
  public void save(AuthUser user) {
    int updated = authUserMapper.updateUserSnapshot(
        user.userId(),
        user.tenantId(),
        user.displayName(),
        user.passwordHash(),
        user.tokenVersion()
    );
    if (updated != 1) {
      throw new IllegalStateException("Failed to update auth user snapshot for account " + user.account());
    }
  }
}
