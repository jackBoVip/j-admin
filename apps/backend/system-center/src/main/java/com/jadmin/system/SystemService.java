package com.jadmin.system;

import com.jadmin.common.cache.CacheDomain;
import com.jadmin.common.cache.CacheKey;
import com.jadmin.common.cache.CacheKeys;
import com.jadmin.common.cache.CacheTtlPolicy;
import com.jadmin.common.cache.RedisCacheSupport;
import com.jadmin.common.cache.codec.CacheCodecFactory;
import com.jadmin.common.cache.codec.CachePayloadCodec;
import com.jadmin.common.security.CurrentUser;
import com.jadmin.system.interfaces.dto.AuditLogItem;
import com.jadmin.system.interfaces.dto.DictionaryItem;
import com.jadmin.system.interfaces.dto.LoginLogItem;
import com.jadmin.system.interfaces.dto.OperLogItem;
import java.util.List;
import org.springframework.stereotype.Service;

/**
 * 提供系统字典与日志查询的业务能力。
 */

@Service
public class SystemService {

  private final RedisCacheSupport redisCacheSupport;
  private final CachePayloadCodec<List<DictionaryItem>> dictionaryCodec;

  public SystemService(RedisCacheSupport redisCacheSupport, CacheCodecFactory cacheCodecFactory) {
    this.redisCacheSupport = redisCacheSupport;
    this.dictionaryCodec = cacheCodecFactory.forListOf(DictionaryItem.class);
  }

  /**
   * 按租户与类型返回字典项，优先命中缓存。
   *
   * @param currentUser 当前会话用户
   * @param dictType 字典类型
   * @return 字典项列表
   */

  public List<DictionaryItem> dictItems(CurrentUser currentUser, String dictType) {
    return redisCacheSupport.getOrLoad(
        dictKey(currentUser, dictType),
        () -> switch (dictType) {
          case "region" -> List.of(
              new DictionaryItem("CN-SH", "Shanghai"),
              new DictionaryItem("CN-BJ", "Beijing")
          );
          case "notice-level" -> List.of(
              new DictionaryItem("info", "Info"),
              new DictionaryItem("warning", "Warning")
          );
          default -> List.of();
        }
    );
  }

  private CacheKey<List<DictionaryItem>> dictKey(CurrentUser currentUser, String dictType) {
    return CacheKey.logical(
        CacheDomain.SYSTEM_DICT,
        CacheKeys.systemDict(currentUser.tenantId(), dictType),
        CacheTtlPolicy.SYSTEM_DICT,
        dictionaryCodec
    );
  }

  /**
   * 返回审计日志样例数据。
   *
   * @return 审计日志列表
   */

  public List<AuditLogItem> auditLogs() {
    return List.of(new AuditLogItem("audit-1", "role:update", "demo-admin", true));
  }

  /**
   * 返回登录日志样例数据。
   *
   * @return 登录日志列表
   */

  public List<LoginLogItem> loginLogs() {
    return List.of(new LoginLogItem("login-1", "demo-admin", "127.0.0.1", true));
  }

  /**
   * 返回操作日志样例数据。
   *
   * @return 操作日志列表
   */

  public List<OperLogItem> operLogs() {
    return List.of(new OperLogItem("oper-1", "menu:query", "demo-admin", true));
  }
}
