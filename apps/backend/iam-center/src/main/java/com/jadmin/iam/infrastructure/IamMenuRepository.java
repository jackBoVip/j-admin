package com.jadmin.iam.infrastructure;

import com.jadmin.iam.infrastructure.persistence.mapper.IamMenuMapper;
import com.jadmin.iam.infrastructure.persistence.model.IamMenuPermissionRow;
import com.jadmin.iam.infrastructure.persistence.model.IamMenuRow;
import com.jadmin.iam.infrastructure.persistence.model.IamMenuSearchTermRow;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

/**
 * 提供 IAM 菜单定义的数据库访问能力。
 */
@Component
public class IamMenuRepository {

  private final IamMenuMapper iamMenuMapper;

  public IamMenuRepository(IamMenuMapper iamMenuMapper) {
    this.iamMenuMapper = iamMenuMapper;
  }

  /**
   * 查询指定租户的全部菜单定义。
   *
   * @param tenantId 租户 ID
   * @return 菜单定义
   */
  public List<MenuDefinition> findByTenant(String tenantId) {
    List<IamMenuRow> menus = iamMenuMapper.selectMenus(tenantId);
    Map<Long, List<String>> searchTermsByMenuId = iamMenuMapper.selectSearchTerms(tenantId).stream()
        .collect(Collectors.groupingBy(
            IamMenuSearchTermRow::getMenuId,
            Collectors.mapping(IamMenuSearchTermRow::getSearchTerm, Collectors.toList())
        ));
    Map<Long, List<String>> permissionsByMenuId = iamMenuMapper.selectPermissions(tenantId).stream()
        .collect(Collectors.groupingBy(
            IamMenuPermissionRow::getMenuId,
            Collectors.mapping(IamMenuPermissionRow::getPermissionCode, Collectors.toList())
        ));

    return menus.stream().map(menu -> new MenuDefinition(
        menu.getId(),
        menu.getParentId(),
        menu.getMenuKey(),
        menu.getRouteKey(),
        menu.getPath(),
        menu.getTitle(),
        menu.getTitleKey(),
        menu.getIcon(),
        menu.getAppName(),
        List.copyOf(searchTermsByMenuId.getOrDefault(menu.getId(), List.of())),
        List.copyOf(permissionsByMenuId.getOrDefault(menu.getId(), List.of()))
    )).toList();
  }

  /**
   * 数据库中的菜单定义快照。
   */
  public record MenuDefinition(
      Long id,
      Long parentId,
      String key,
      String routeKey,
      String path,
      String title,
      String titleKey,
      String icon,
      String appName,
      List<String> searchTerms,
      List<String> permissionCodes
  ) {
  }
}
