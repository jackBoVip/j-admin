package com.jadmin.system;

import com.jadmin.common.security.CurrentUser;
import com.jadmin.common.web.ApiResponse;
import com.jadmin.system.api.SystemApiPaths;
import com.jadmin.system.api.dto.AuditLogItem;
import com.jadmin.system.api.dto.DictionaryItem;
import com.jadmin.system.api.dto.LoginLogItem;
import com.jadmin.system.api.dto.OperLogItem;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 对外提供系统子应用的字典与日志查询接口。
 */

@RestController
@RequestMapping(SystemApiPaths.ROOT)
@Tag(name = "System Center", description = "系统字典与日志接口")
public class SystemController {

  private final SystemService systemService;

  public SystemController(SystemService systemService) {
    this.systemService = systemService;
  }

  /**
   * 按字典类型查询当前租户字典项。
   *
   * @param jwt 当前访问令牌
   * @param dictType 字典类型
   * @return 字典项列表
   */

  @Operation(summary = "获取字典项")
  @GetMapping(SystemApiPaths.DICTS)
  public ApiResponse<List<DictionaryItem>> dictItems(
      @AuthenticationPrincipal Jwt jwt,
      @PathVariable String dictType
  ) {
    return ApiResponse.success(systemService.dictItems(CurrentUser.fromJwt(jwt), dictType));
  }

  /**
   * 查询审计日志列表。
   *
   * @return 审计日志列表
   */

  @Operation(summary = "获取审计日志")
  @GetMapping(SystemApiPaths.AUDIT_LOGS)
  public ApiResponse<List<AuditLogItem>> auditLogs(@AuthenticationPrincipal Jwt jwt) {
    return ApiResponse.success(systemService.auditLogs(CurrentUser.fromJwt(jwt)));
  }

  /**
   * 查询登录日志列表。
   *
   * @return 登录日志列表
   */

  @Operation(summary = "获取登录日志")
  @GetMapping(SystemApiPaths.LOGIN_LOGS)
  public ApiResponse<List<LoginLogItem>> loginLogs(@AuthenticationPrincipal Jwt jwt) {
    return ApiResponse.success(systemService.loginLogs(CurrentUser.fromJwt(jwt)));
  }

  /**
   * 查询操作日志列表。
   *
   * @return 操作日志列表
   */

  @Operation(summary = "获取操作日志")
  @GetMapping(SystemApiPaths.OPER_LOGS)
  public ApiResponse<List<OperLogItem>> operLogs(@AuthenticationPrincipal Jwt jwt) {
    return ApiResponse.success(systemService.operLogs(CurrentUser.fromJwt(jwt)));
  }
}
