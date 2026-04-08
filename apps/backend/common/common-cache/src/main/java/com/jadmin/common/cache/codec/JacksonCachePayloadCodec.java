package com.jadmin.common.cache.codec;

import tools.jackson.databind.JavaType;
import tools.jackson.databind.ObjectMapper;

/**
 * 基于 Jackson 的缓存载荷编解码实现。
 */

public final class JacksonCachePayloadCodec<T> implements CachePayloadCodec<T> {

  private final ObjectMapper objectMapper;
  private final JavaType javaType;

  public JacksonCachePayloadCodec(ObjectMapper objectMapper, JavaType javaType) {
    this.objectMapper = objectMapper;
    this.javaType = javaType;
  }

  /**
   * 将缓存对象序列化为字符串。
   *
   * @param value 缓存对象
   * @return 序列化结果
   */

  @Override
  public String serialize(T value) {
    try {
      return objectMapper.writeValueAsString(value);
    } catch (Exception exception) {
      throw new IllegalStateException("Failed to serialize cache payload", exception);
    }
  }

  /**
   * 将字符串反序列化为缓存对象。
   *
   * @param value 序列化字符串
   * @return 反序列化对象
   */

  @Override
  public T deserialize(String value) {
    try {
      return objectMapper.readValue(value, javaType);
    } catch (Exception exception) {
      throw new IllegalStateException("Failed to deserialize cache payload", exception);
    }
  }
}
