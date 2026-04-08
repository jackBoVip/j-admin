package com.jadmin.iam.interfaces.dto;

import java.util.List;

/**
 * 表示前端菜单树中的节点定义。
 */

public record MenuNode(
    String key,
    String path,
    String title,
    String icon,
    String appName,
    List<MenuNode> children,
    List<String> searchTerms
) {

  public MenuNode {
    children = children == null ? null : List.copyOf(children);
    searchTerms = searchTerms == null ? List.of() : List.copyOf(searchTerms);
  }
}
