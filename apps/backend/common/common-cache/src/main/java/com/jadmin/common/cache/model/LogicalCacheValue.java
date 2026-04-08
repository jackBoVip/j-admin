package com.jadmin.common.cache.model;

/**
 * 表示逻辑过期缓存中的载荷与过期元数据。
 */

public record LogicalCacheValue(String payload, long expiresAtEpochMilli, boolean nullValue) {
}
