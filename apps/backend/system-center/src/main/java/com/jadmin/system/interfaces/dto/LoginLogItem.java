package com.jadmin.system.interfaces.dto;

/**
 * 表示登录日志列表中的单条记录。
 */

public record LoginLogItem(String id, String account, String sourceIp, boolean success) {
}
