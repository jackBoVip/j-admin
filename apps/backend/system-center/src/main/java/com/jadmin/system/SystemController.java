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

@RestController
@RequestMapping("/system")
public class SystemController {

  private final SystemService systemService;

  public SystemController(SystemService systemService) {
    this.systemService = systemService;
  }

  @GetMapping("/dicts/{dictType}")
  public ApiResponse<List<DictionaryItem>> dictItems(
      @AuthenticationPrincipal Jwt jwt,
      @PathVariable String dictType
  ) {
    return ApiResponse.success(systemService.dictItems(CurrentUser.fromJwt(jwt), dictType));
  }

  @GetMapping("/audit-logs")
  public ApiResponse<List<AuditLogItem>> auditLogs() {
    return ApiResponse.success(systemService.auditLogs());
  }

  @GetMapping("/login-logs")
  public ApiResponse<List<LoginLogItem>> loginLogs() {
    return ApiResponse.success(systemService.loginLogs());
  }

  @GetMapping("/oper-logs")
  public ApiResponse<List<OperLogItem>> operLogs() {
    return ApiResponse.success(systemService.operLogs());
  }
}
