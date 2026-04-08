package com.jadmin.system.interfaces.dto;

/**
 * 表示审计日志列表中的单条记录。
 */

public record AuditLogItem(String id, String action, String operator, boolean success) {
}
