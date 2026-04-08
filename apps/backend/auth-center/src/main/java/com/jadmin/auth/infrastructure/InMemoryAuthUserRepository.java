package com.jadmin.auth.infrastructure;

import com.jadmin.auth.domain.model.AuthUser;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * 提供认证用户的内存仓储实现，仅用于示例与本地运行。
 */

@Component
public class InMemoryAuthUserRepository {

  /**
   * 默认租户ID。
   */

  public static final String DEFAULT_TENANT_ID = "tenant-default";

  private final Map<String, AuthUser> usersByAccount = new ConcurrentHashMap<>();

  public InMemoryAuthUserRepository(PasswordEncoder passwordEncoder) {
    save(new AuthUser(
        "user-demo-admin",
        DEFAULT_TENANT_ID,
        "demo-admin",
        "Demo Admin",
        passwordEncoder.encode("Admin@12345"),
        List.of("admin"),
        List.of(
            "app:j-mf03110-user-center:view",
            "app:j-mf04110-order-center:view",
            "app:j-mf01110-system-admin:view"
        ),
        1
    ));
  }

  /**
   * 按账号查询认证用户。
   *
   * @param account 账号
   * @return 认证用户
   */

  public Optional<AuthUser> findByAccount(String account) {
    return Optional.ofNullable(usersByAccount.get(account));
  }

  /**
   * 保存认证用户快照。
   *
   * @param user 认证用户
   */

  public void save(AuthUser user) {
    usersByAccount.put(user.account(), user);
  }
}
