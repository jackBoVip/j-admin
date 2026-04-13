package com.jadmin.iam.api.dto;

import java.util.List;

/**
 * 表示前端菜单树中的节点定义。
 */
public record MenuNode(
    String key,
    String routeKey,
    String path,
    String titleKey,
    String icon,
    String appName,
    List<String> auth,
    List<MenuNode> children,
    List<String> searchTerms
) {

  public MenuNode {
    auth = auth == null ? List.of() : List.copyOf(auth);
    children = children == null ? null : List.copyOf(children);
    searchTerms = searchTerms == null ? List.of() : List.copyOf(searchTerms);
  }
}
