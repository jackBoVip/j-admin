package com.jadmin.iam.api.client;

import com.jadmin.common.web.ApiResponse;
import com.jadmin.iam.api.IamApiPaths;
import com.jadmin.iam.api.dto.MenuNode;
import java.util.List;
import org.springframework.http.HttpHeaders;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.service.annotation.DeleteExchange;
import org.springframework.web.service.annotation.GetExchange;
import org.springframework.web.service.annotation.HttpExchange;

/**
 * 提供 IAM 中心的声明式 HTTP 契约。
 */
@HttpExchange(IamApiPaths.ROOT)
public interface IamCenterHttpClient {

  @GetExchange(IamApiPaths.MENUS_TREE)
  ApiResponse<List<MenuNode>> menus(@RequestHeader(HttpHeaders.AUTHORIZATION) String authorization);

  @GetExchange(IamApiPaths.PERMISSIONS_CURRENT)
  ApiResponse<List<String>> currentPermissions(@RequestHeader(HttpHeaders.AUTHORIZATION) String authorization);

  @DeleteExchange(IamApiPaths.CACHE_CURRENT_USER)
  ApiResponse<Void> evictCurrentUser(@RequestHeader(HttpHeaders.AUTHORIZATION) String authorization);
}
