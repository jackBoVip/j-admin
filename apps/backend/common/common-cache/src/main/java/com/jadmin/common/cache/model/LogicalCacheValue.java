package com.jadmin.common.cache.model;

public record LogicalCacheValue(String payload, long expiresAtEpochMilli, boolean nullValue) {
}
