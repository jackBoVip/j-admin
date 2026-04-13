package com.jadmin.iam.infrastructure.persistence.model;

/**
 * 表示 IAM 菜单权限映射行。
 */
public class IamMenuPermissionRow {

  private Long menuId;
  private String permissionCode;

  public Long getMenuId() {
    return menuId;
  }

  public void setMenuId(Long menuId) {
    this.menuId = menuId;
  }

  public String getPermissionCode() {
    return permissionCode;
  }

  public void setPermissionCode(String permissionCode) {
    this.permissionCode = permissionCode;
  }
}
