package com.jadmin.iam.infrastructure.persistence.model;

/**
 * 表示 IAM 菜单搜索词行。
 */
public class IamMenuSearchTermRow {

  private Long menuId;
  private String searchTerm;

  public Long getMenuId() {
    return menuId;
  }

  public void setMenuId(Long menuId) {
    this.menuId = menuId;
  }

  public String getSearchTerm() {
    return searchTerm;
  }

  public void setSearchTerm(String searchTerm) {
    this.searchTerm = searchTerm;
  }
}
