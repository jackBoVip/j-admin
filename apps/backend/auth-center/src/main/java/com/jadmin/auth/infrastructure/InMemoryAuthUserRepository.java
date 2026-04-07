package com.jadmin.auth.infrastructure;

import com.jadmin.auth.domain.model.AuthUser;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class InMemoryAuthUserRepository {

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

  public Optional<AuthUser> findByAccount(String account) {
    return Optional.ofNullable(usersByAccount.get(account));
  }

  public void save(AuthUser user) {
    usersByAccount.put(user.account(), user);
  }
}
