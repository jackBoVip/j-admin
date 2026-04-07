package com.jadmin.common.cache.codec;

import tools.jackson.databind.JavaType;
import tools.jackson.databind.ObjectMapper;

public final class JacksonCachePayloadCodec<T> implements CachePayloadCodec<T> {

  private final ObjectMapper objectMapper;
  private final JavaType javaType;

  public JacksonCachePayloadCodec(ObjectMapper objectMapper, JavaType javaType) {
    this.objectMapper = objectMapper;
    this.javaType = javaType;
  }

  @Override
  public String serialize(T value) {
    try {
      return objectMapper.writeValueAsString(value);
    } catch (Exception exception) {
      throw new IllegalStateException("Failed to serialize cache payload", exception);
    }
  }

  @Override
  public T deserialize(String value) {
    try {
      return objectMapper.readValue(value, javaType);
    } catch (Exception exception) {
      throw new IllegalStateException("Failed to deserialize cache payload", exception);
    }
  }
}
