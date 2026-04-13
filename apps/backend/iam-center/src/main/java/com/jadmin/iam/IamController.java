package com.jadmin.iam;

import com.jadmin.common.security.CurrentUser;
import com.jadmin.common.web.ApiResponse;
import com.jadmin.iam.api.IamApiPaths;
import com.jadmin.iam.api.dto.MenuNode;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 对外提供 IAM 子应用的菜单、权限与缓存接口。
 */

@RestController
@RequestMapping(IamApiPaths.ROOT)
@Tag(name = "IAM Center", description = "菜单与权限接口")
public class IamController {

  private final IamService iamService;

  public IamController(IamService iamService) {
    this.iamService = iamService;
  }

  /**
   * 查询当前会话可见的菜单树。
   *
   * @param jwt 当前访问令牌
   * @return 菜单树
   */

  @Operation(summary = "获取当前用户菜单树")
  @GetMapping(IamApiPaths.MENUS_TREE)
  public ApiResponse<List<MenuNode>> menus(@AuthenticationPrincipal Jwt jwt) {
    return ApiResponse.success(iamService.menuTree(CurrentUser.fromJwt(jwt)));
  }

  /**
   * 查询当前会话权限集合。
   *
   * @param jwt 当前访问令牌
   * @return 权限集合
   */

  @Operation(summary = "获取当前用户权限集")
  @GetMapping(IamApiPaths.PERMISSIONS_CURRENT)
  public ApiResponse<List<String>> currentPermissions(@AuthenticationPrincipal Jwt jwt) {
    return ApiResponse.success(iamService.currentPermissions(CurrentUser.fromJwt(jwt)));
  }

  /**
   * 清理当前用户相关缓存。
   *
   * @param jwt 当前访问令牌
   * @return 空成功响应
   */

  @Operation(summary = "清理当前用户 IAM 缓存")
  @DeleteMapping(IamApiPaths.CACHE_CURRENT_USER)
  public ApiResponse<Void> evictCurrentUser(@AuthenticationPrincipal Jwt jwt) {
    iamService.evictCurrentUser(CurrentUser.fromJwt(jwt));
    return ApiResponse.success();
  }
}
