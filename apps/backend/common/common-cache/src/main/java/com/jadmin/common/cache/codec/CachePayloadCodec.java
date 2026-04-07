package com.jadmin.common.cache.codec;

public interface CachePayloadCodec<T> {

  String serialize(T value);

  T deserialize(String value);
}
