package com.jadmin.iam;

import com.jadmin.iam.interfaces.dto.MenuNode;
import com.jadmin.common.security.CurrentUser;
import com.jadmin.common.web.ApiResponse;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

/**
 * 对外提供 IAM 子应用的菜单、权限与缓存接口。
 */

@RestController
@RequestMapping("/iam")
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

  @GetMapping("/menus/tree")
  public ApiResponse<List<MenuNode>> menus(@AuthenticationPrincipal Jwt jwt) {
    return ApiResponse.success(iamService.menuTree(CurrentUser.fromJwt(jwt)));
  }

  /**
   * 查询当前会话权限集合。
   *
   * @param jwt 当前访问令牌
   * @return 权限集合
   */

  @GetMapping("/permissions/current")
  public ApiResponse<List<String>> currentPermissions(@AuthenticationPrincipal Jwt jwt) {
    return ApiResponse.success(iamService.currentPermissions(CurrentUser.fromJwt(jwt)));
  }

  /**
   * 清理当前用户相关缓存。
   *
   * @param jwt 当前访问令牌
   * @return 空成功响应
   */

  @DeleteMapping("/cache/current-user")
  public ApiResponse<Void> evictCurrentUser(@AuthenticationPrincipal Jwt jwt) {
    iamService.evictCurrentUser(CurrentUser.fromJwt(jwt));
    return ApiResponse.success();
  }
}
