package com.jadmin.system.infrastructure.persistence.model;

/**
 * 表示审计日志查询行。
 */
public class SystemAuditLogRow {

  private String id;
  private String action;
  private String operator;
  private boolean success;

  public String getId() {
    return id;
  }

  public void setId(String id) {
    this.id = id;
  }

  public String getAction() {
    return action;
  }

  public void setAction(String action) {
    this.action = action;
  }

  public String getOperator() {
    return operator;
  }

  public void setOperator(String operator) {
    this.operator = operator;
  }

  public boolean isSuccess() {
    return success;
  }

  public void setSuccess(boolean success) {
    this.success = success;
  }
}
