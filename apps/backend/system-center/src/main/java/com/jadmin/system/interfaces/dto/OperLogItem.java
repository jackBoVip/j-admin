package com.jadmin.system.interfaces.dto;

public record OperLogItem(String id, String action, String operator, boolean success) {
}
