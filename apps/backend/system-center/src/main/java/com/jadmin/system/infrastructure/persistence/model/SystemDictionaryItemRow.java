package com.jadmin.system.infrastructure.persistence.model;

/**
 * 表示字典项查询行。
 */
public class SystemDictionaryItemRow {

  private String value;
  private String label;

  public String getValue() {
    return value;
  }

  public void setValue(String value) {
    this.value = value;
  }

  public String getLabel() {
    return label;
  }

  public void setLabel(String label) {
    this.label = label;
  }
}
