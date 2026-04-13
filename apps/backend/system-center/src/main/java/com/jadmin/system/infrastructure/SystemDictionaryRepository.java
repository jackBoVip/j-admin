package com.jadmin.system.infrastructure;

import com.jadmin.system.infrastructure.persistence.mapper.SystemDataMapper;
import com.jadmin.system.api.dto.DictionaryItem;
import java.util.List;
import org.springframework.stereotype.Component;

/**
 * 提供系统字典的数据库查询能力。
 */
@Component
public class SystemDictionaryRepository {

  private final SystemDataMapper systemDataMapper;

  public SystemDictionaryRepository(SystemDataMapper systemDataMapper) {
    this.systemDataMapper = systemDataMapper;
  }

  /**
   * 查询指定租户和字典类型下的字典项。
   *
   * @param tenantId 租户 ID
   * @param dictType 字典类型
   * @return 字典项列表
   */
  public List<DictionaryItem> findItems(String tenantId, String dictType) {
    return systemDataMapper.selectDictItems(tenantId, dictType).stream()
        .map(row -> new DictionaryItem(row.getValue(), row.getLabel()))
        .toList();
  }
}
