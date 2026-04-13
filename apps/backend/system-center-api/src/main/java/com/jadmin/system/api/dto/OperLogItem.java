package com.jadmin.system.api.dto;

/**
 * 表示操作日志列表中的单条记录。
 */
public record OperLogItem(String id, String action, String operator, boolean success) {
}
