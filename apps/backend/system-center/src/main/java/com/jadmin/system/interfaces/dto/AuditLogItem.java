package com.jadmin.system.interfaces.dto;

public record AuditLogItem(String id, String action, String operator, boolean success) {
}
