package com.jadmin.system;

import com.jadmin.common.security.CurrentUser;
import com.jadmin.common.web.ApiResponse;
import com.jadmin.system.interfaces.dto.AuditLogItem;
import com.jadmin.system.interfaces.dto.DictionaryItem;
import com.jadmin.system.interfaces.dto.LoginLogItem;
import com.jadmin.system.interfaces.dto.OperLogItem;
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
@RequestMapping("/system")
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

  @GetMapping("/dicts/{dictType}")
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

  @GetMapping("/audit-logs")
  public ApiResponse<List<AuditLogItem>> auditLogs() {
    return ApiResponse.success(systemService.auditLogs());
  }

  /**
   * 查询登录日志列表。
   *
   * @return 登录日志列表
   */

  @GetMapping("/login-logs")
  public ApiResponse<List<LoginLogItem>> loginLogs() {
    return ApiResponse.success(systemService.loginLogs());
  }

  /**
   * 查询操作日志列表。
   *
   * @return 操作日志列表
   */

  @GetMapping("/oper-logs")
  public ApiResponse<List<OperLogItem>> operLogs() {
    return ApiResponse.success(systemService.operLogs());
  }
}
