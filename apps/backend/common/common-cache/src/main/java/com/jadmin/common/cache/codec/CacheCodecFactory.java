package com.jadmin.common.cache.codec;

import java.util.List;
import org.springframework.stereotype.Component;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

/**
 * 按目标类型创建缓存载荷编解码器。
 */

@Component
public class CacheCodecFactory {

  private final ObjectMapper objectMapper;

  public CacheCodecFactory(ObjectMapper objectMapper) {
    this.objectMapper = objectMapper;
  }

  /**
   * 为普通类型创建编解码器。
   *
   * @param type 目标类型
   * @return 对应的缓存编解码器
   */

  public <T> CachePayloadCodec<T> forType(Class<T> type) {
    return new JacksonCachePayloadCodec<>(objectMapper, objectMapper.constructType(type));
  }

  /**
   * 为泛型类型创建编解码器。
   *
   * @param typeReference 泛型类型引用
   * @return 对应的缓存编解码器
   */

  public <T> CachePayloadCodec<T> forType(TypeReference<T> typeReference) {
    return new JacksonCachePayloadCodec<>(objectMapper, objectMapper.constructType(typeReference));
  }

  /**
   * 为列表类型创建编解码器。
   *
   * @param elementType 列表元素类型
   * @return 列表缓存编解码器
   */

  public <T> CachePayloadCodec<List<T>> forListOf(Class<T> elementType) {
    return new JacksonCachePayloadCodec<>(
        objectMapper,
        objectMapper.getTypeFactory().constructCollectionType(List.class, elementType)
    );
  }
}
