package com.jadmin.iam;

import com.jadmin.common.cache.CacheEvictionPublisher;
import com.jadmin.common.cache.CacheDomain;
import com.jadmin.common.cache.CacheKey;
import com.jadmin.common.cache.CacheKeys;
import com.jadmin.common.cache.RedisCacheSupport;
import com.jadmin.common.cache.CacheTtlPolicy;
import com.jadmin.common.cache.codec.CacheCodecFactory;
import com.jadmin.common.cache.codec.CachePayloadCodec;
import com.jadmin.common.security.CurrentUser;
import com.jadmin.iam.interfaces.dto.MenuNode;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;

/**
 * 提供 IAM 菜单与权限查询，并维护相关缓存失效。
 */

@Service
public class IamService {

  private final RedisCacheSupport redisCacheSupport;
  private final CacheEvictionPublisher cacheEvictionPublisher;
  private final CachePayloadCodec<List<MenuNode>> menuNodesCodec;
  private final CachePayloadCodec<List<String>> permissionCodec;
  private final CachePayloadCodec<CurrentUser> currentUserCodec;

  public IamService(
      RedisCacheSupport redisCacheSupport,
      CacheEvictionPublisher cacheEvictionPublisher,
      CacheCodecFactory cacheCodecFactory
  ) {
    this.redisCacheSupport = redisCacheSupport;
    this.cacheEvictionPublisher = cacheEvictionPublisher;
    this.menuNodesCodec = cacheCodecFactory.forListOf(MenuNode.class);
    this.permissionCodec = cacheCodecFactory.forListOf(String.class);
    this.currentUserCodec = cacheCodecFactory.forType(CurrentUser.class);
  }

  /**
   * 返回当前会话可见的菜单树，优先命中缓存。
   *
   * @param currentUser 当前会话用户
   * @return 菜单树
   */

  public List<MenuNode> menuTree(CurrentUser currentUser) {
    return redisCacheSupport.getOrLoad(
        menuTreeKey(currentUser),
        () -> buildMenus(currentUser)
    );
  }

  /**
   * 返回当前会话权限集合，优先命中缓存。
   *
   * @param currentUser 当前会话用户
   * @return 权限集合
   */

  public List<String> currentPermissions(CurrentUser currentUser) {
    return redisCacheSupport.getOrLoad(
        permissionKey(currentUser),
        currentUser::permissions
    );
  }

  /**
   * 发布当前用户相关缓存的失效事件。
   *
   * @param currentUser 当前会话用户
   */

  public void evictCurrentUser(CurrentUser currentUser) {
    cacheEvictionPublisher.evictAllKeys(List.of(
        menuTreeKey(currentUser),
        permissionKey(currentUser),
        currentUserKey(currentUser)
    ));
  }

  private CacheKey<List<MenuNode>> menuTreeKey(CurrentUser currentUser) {
    return CacheKey.logical(
        CacheDomain.IAM_MENUS,
        CacheKeys.iamMenus(currentUser.tenantId(), currentUser.userId()),
        CacheTtlPolicy.IAM_MENUS,
        menuNodesCodec
    );
  }

  private CacheKey<List<String>> permissionKey(CurrentUser currentUser) {
    return CacheKey.plain(
        CacheDomain.IAM_PERMISSIONS,
        CacheKeys.iamPermissions(currentUser.tenantId(), currentUser.userId()),
        CacheTtlPolicy.IAM_PERMISSIONS,
        permissionCodec
    );
  }

  private CacheKey<CurrentUser> currentUserKey(CurrentUser currentUser) {
    return CacheKey.plain(
        CacheDomain.IAM_USER,
        CacheKeys.iamUser(currentUser.tenantId(), currentUser.userId()),
        CacheTtlPolicy.IAM_USER,
        currentUserCodec
    );
  }

  private List<MenuNode> buildMenus(CurrentUser currentUser) {
    List<MenuNode> menus = new ArrayList<>();
    menus.add(new MenuNode("dashboard", "/dashboard", "menu.dashboard", "DashboardOutlined", null, null, List.of(
        "dashboard", "overview", "host", "platform"
    )));

    if (currentUser.permissions().contains("app:j-mf03110-user-center:view")) {
      menus.add(new MenuNode(
          "j-mf03110-user-center",
          "/apps/user/overview",
          "Users",
          "TeamOutlined",
          "j-mf03110-user-center",
          List.of(
              new MenuNode("j-mf03110-user-center:overview", "/apps/user/overview", "Overview", "TeamOutlined", "j-mf03110-user-center", null, List.of("user", "overview", "member")),
              new MenuNode("j-mf03110-user-center:details", "/apps/user/details", "Details", "TeamOutlined", "j-mf03110-user-center", null, List.of("user", "details", "permission"))
          ),
          List.of("user", "users", "member")
      ));
    }

    if (currentUser.permissions().contains("app:j-mf04110-order-center:view")) {
      menus.add(new MenuNode(
          "j-mf04110-order-center",
          "/apps/order/overview",
          "Orders",
          "ShoppingCartOutlined",
          "j-mf04110-order-center",
          List.of(
              new MenuNode("j-mf04110-order-center:overview", "/apps/order/overview", "Overview", "ShoppingCartOutlined", "j-mf04110-order-center", null, List.of("order", "orders", "overview")),
              new MenuNode("j-mf04110-order-center:details", "/apps/order/details", "Details", "ShoppingCartOutlined", "j-mf04110-order-center", null, List.of("order", "orders", "status"))
          ),
          List.of("order", "orders")
      ));
    }

    if (currentUser.permissions().contains("app:j-mf01110-system-admin:view")) {
      menus.add(new MenuNode(
          "j-mf01110-system-admin",
          "/apps/system/overview",
          "System",
          "SettingOutlined",
          "j-mf01110-system-admin",
          List.of(
              new MenuNode("j-mf01110-system-admin:overview", "/apps/system/overview", "Overview", "SettingOutlined", "j-mf01110-system-admin", null, List.of("system", "settings", "platform")),
              new MenuNode("j-mf01110-system-admin:details", "/apps/system/details", "Details", "SettingOutlined", "j-mf01110-system-admin", null, List.of("system", "plugin", "extension"))
          ),
          List.of("system", "settings")
      ));
    }

    return List.copyOf(menus);
  }
}
