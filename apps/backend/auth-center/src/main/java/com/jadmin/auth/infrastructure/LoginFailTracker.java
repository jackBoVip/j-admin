package com.jadmin.auth.infrastructure;

import com.jadmin.common.cache.CacheKeys;
import com.jadmin.common.cache.CacheTtlPolicy;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

/**
 * 统计指定租户账号的登录失败次数并控制过期。
 */

@Component
public class LoginFailTracker {

  private final StringRedisTemplate stringRedisTemplate;

  public LoginFailTracker(StringRedisTemplate stringRedisTemplate) {
    this.stringRedisTemplate = stringRedisTemplate;
  }

  /**
   * 查询账号当前登录失败次数。
   *
   * @param tenantId 租户ID
   * @param account 账号
   * @return 登录失败次数
   */

  public int count(String tenantId, String account) {
    String value = stringRedisTemplate.opsForValue().get(CacheKeys.authLoginFail(tenantId, account));
    return value == null ? 0 : Integer.parseInt(value);
  }

  /**
   * 将账号登录失败次数加一并按策略设置过期。
   *
   * @param tenantId 租户ID
   * @param account 账号
   */

  public void increment(String tenantId, String account) {
    String key = CacheKeys.authLoginFail(tenantId, account);
    Long current = stringRedisTemplate.opsForValue().increment(key);
    if (current != null && current == 1) {
      stringRedisTemplate.expire(key, CacheTtlPolicy.AUTH_LOGIN_FAIL.ttl());
    }
  }

  /**
   * 清空账号登录失败计数。
   *
   * @param tenantId 租户ID
   * @param account 账号
   */

  public void clear(String tenantId, String account) {
    stringRedisTemplate.delete(CacheKeys.authLoginFail(tenantId, account));
  }
}
