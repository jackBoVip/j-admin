package com.jadmin.system.infrastructure.persistence.model;

/**
 * 表示登录日志查询行。
 */
public class SystemLoginLogRow {

  private String id;
  private String account;
  private String sourceIp;
  private boolean success;

  public String getId() {
    return id;
  }

  public void setId(String id) {
    this.id = id;
  }

  public String getAccount() {
    return account;
  }

  public void setAccount(String account) {
    this.account = account;
  }

  public String getSourceIp() {
    return sourceIp;
  }

  public void setSourceIp(String sourceIp) {
    this.sourceIp = sourceIp;
  }

  public boolean isSuccess() {
    return success;
  }

  public void setSuccess(boolean success) {
    this.success = success;
  }
}
