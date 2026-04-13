package com.jadmin.system.api.client;

import com.jadmin.common.web.ApiResponse;
import com.jadmin.system.api.SystemApiPaths;
import com.jadmin.system.api.dto.AuditLogItem;
import com.jadmin.system.api.dto.DictionaryItem;
import com.jadmin.system.api.dto.LoginLogItem;
import com.jadmin.system.api.dto.OperLogItem;
import java.util.List;
import org.springframework.http.HttpHeaders;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.service.annotation.GetExchange;
import org.springframework.web.service.annotation.HttpExchange;

/**
 * 提供系统中心的声明式 HTTP 契约。
 */
@HttpExchange(SystemApiPaths.ROOT)
public interface SystemCenterHttpClient {

  @GetExchange(SystemApiPaths.DICTS)
  ApiResponse<List<DictionaryItem>> dictItems(
      @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization,
      @PathVariable String dictType
  );

  @GetExchange(SystemApiPaths.AUDIT_LOGS)
  ApiResponse<List<AuditLogItem>> auditLogs(@RequestHeader(HttpHeaders.AUTHORIZATION) String authorization);

  @GetExchange(SystemApiPaths.LOGIN_LOGS)
  ApiResponse<List<LoginLogItem>> loginLogs(@RequestHeader(HttpHeaders.AUTHORIZATION) String authorization);

  @GetExchange(SystemApiPaths.OPER_LOGS)
  ApiResponse<List<OperLogItem>> operLogs(@RequestHeader(HttpHeaders.AUTHORIZATION) String authorization);
}
