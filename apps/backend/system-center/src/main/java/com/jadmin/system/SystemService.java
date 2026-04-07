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

@Service
public class SystemService {

  private final RedisCacheSupport redisCacheSupport;
  private final CachePayloadCodec<List<DictionaryItem>> dictionaryCodec;

  public SystemService(RedisCacheSupport redisCacheSupport, CacheCodecFactory cacheCodecFactory) {
    this.redisCacheSupport = redisCacheSupport;
    this.dictionaryCodec = cacheCodecFactory.forListOf(DictionaryItem.class);
  }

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

  public List<AuditLogItem> auditLogs() {
    return List.of(new AuditLogItem("audit-1", "role:update", "demo-admin", true));
  }

  public List<LoginLogItem> loginLogs() {
    return List.of(new LoginLogItem("login-1", "demo-admin", "127.0.0.1", true));
  }

  public List<OperLogItem> operLogs() {
    return List.of(new OperLogItem("oper-1", "menu:query", "demo-admin", true));
  }
}
