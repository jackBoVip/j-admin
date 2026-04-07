package com.jadmin.common.cache.codec;

import java.util.List;
import org.springframework.stereotype.Component;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

@Component
public class CacheCodecFactory {

  private final ObjectMapper objectMapper;

  public CacheCodecFactory(ObjectMapper objectMapper) {
    this.objectMapper = objectMapper;
  }

  public <T> CachePayloadCodec<T> forType(Class<T> type) {
    return new JacksonCachePayloadCodec<>(objectMapper, objectMapper.constructType(type));
  }

  public <T> CachePayloadCodec<T> forType(TypeReference<T> typeReference) {
    return new JacksonCachePayloadCodec<>(objectMapper, objectMapper.constructType(typeReference));
  }

  public <T> CachePayloadCodec<List<T>> forListOf(Class<T> elementType) {
    return new JacksonCachePayloadCodec<>(
        objectMapper,
        objectMapper.getTypeFactory().constructCollectionType(List.class, elementType)
    );
  }
}
