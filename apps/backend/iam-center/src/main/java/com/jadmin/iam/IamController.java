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

@RestController
@RequestMapping("/iam")
public class IamController {

  private final IamService iamService;

  public IamController(IamService iamService) {
    this.iamService = iamService;
  }

  @GetMapping("/menus/tree")
  public ApiResponse<List<MenuNode>> menus(@AuthenticationPrincipal Jwt jwt) {
    return ApiResponse.success(iamService.menuTree(CurrentUser.fromJwt(jwt)));
  }

  @GetMapping("/permissions/current")
  public ApiResponse<List<String>> currentPermissions(@AuthenticationPrincipal Jwt jwt) {
    return ApiResponse.success(iamService.currentPermissions(CurrentUser.fromJwt(jwt)));
  }

  @DeleteMapping("/cache/current-user")
  public ApiResponse<Void> evictCurrentUser(@AuthenticationPrincipal Jwt jwt) {
    iamService.evictCurrentUser(CurrentUser.fromJwt(jwt));
    return ApiResponse.success();
  }
}
