package com.jadmin.common.cache.codec;

/**
 * CachePayloadCodec接口。
 */

public interface CachePayloadCodec<T> {

  String serialize(T value);

  T deserialize(String value);
}
