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
import com.jadmin.iam.api.dto.MenuNode;
import com.jadmin.iam.infrastructure.IamMenuRepository;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

/**
 * 提供 IAM 菜单与权限查询，并维护相关缓存失效。
 */

@Service
public class IamService {

  private final RedisCacheSupport redisCacheSupport;
  private final CacheEvictionPublisher cacheEvictionPublisher;
  private final IamMenuRepository iamMenuRepository;
  private final CachePayloadCodec<List<MenuNode>> menuNodesCodec;
  private final CachePayloadCodec<List<String>> permissionCodec;
  private final CachePayloadCodec<CurrentUser> currentUserCodec;

  public IamService(
      RedisCacheSupport redisCacheSupport,
      CacheEvictionPublisher cacheEvictionPublisher,
      IamMenuRepository iamMenuRepository,
      CacheCodecFactory cacheCodecFactory
  ) {
    this.redisCacheSupport = redisCacheSupport;
    this.cacheEvictionPublisher = cacheEvictionPublisher;
    this.iamMenuRepository = iamMenuRepository;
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
    List<IamMenuRepository.MenuDefinition> definitions = iamMenuRepository.findByTenant(currentUser.tenantId());
    Map<Long, List<IamMenuRepository.MenuDefinition>> childrenByParentId = definitions.stream()
        .collect(Collectors.groupingBy(
            definition -> definition.parentId() == null ? 0L : definition.parentId(),
            Collectors.toList()
        ));
    Set<String> permissions = Set.copyOf(currentUser.permissions());
    return buildChildren(childrenByParentId.getOrDefault(0L, List.of()), childrenByParentId, permissions);
  }

  private List<MenuNode> buildChildren(
      List<IamMenuRepository.MenuDefinition> definitions,
      Map<Long, List<IamMenuRepository.MenuDefinition>> childrenByParentId,
      Set<String> permissions
  ) {
    List<MenuNode> nodes = new ArrayList<>();

    for (IamMenuRepository.MenuDefinition definition : definitions) {
      if (!isAccessible(definition, permissions)) {
        continue;
      }

      List<MenuNode> children = buildChildren(
          childrenByParentId.getOrDefault(definition.id(), List.of()),
          childrenByParentId,
          permissions
      );
      nodes.add(new MenuNode(
          definition.key(),
          definition.routeKey(),
          definition.path(),
          definition.titleKey(),
          definition.icon(),
          definition.appName(),
          definition.permissionCodes(),
          children.isEmpty() ? null : children,
          definition.searchTerms()
      ));
    }

    return List.copyOf(nodes);
  }

  private boolean isAccessible(IamMenuRepository.MenuDefinition definition, Set<String> permissions) {
    return definition.permissionCodes().isEmpty()
        || definition.permissionCodes().stream().anyMatch(permissions::contains);
  }
}
