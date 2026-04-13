package com.jadmin.common.mybatis;

import org.apache.ibatis.type.JdbcType;
import org.mybatis.spring.boot.autoconfigure.ConfigurationCustomizer;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;
import org.springframework.transaction.annotation.EnableTransactionManagement;

/**
 * 提供 MyBatis 在各后端服务中的公共配置。
 */
@AutoConfiguration
@EnableTransactionManagement
public class CommonMybatisConfiguration {

  @Bean
  @ConditionalOnMissingBean
  ConfigurationCustomizer mybatisConfigurationCustomizer() {
    return (org.apache.ibatis.session.Configuration configuration) -> {
      configuration.setMapUnderscoreToCamelCase(true);
      configuration.setCacheEnabled(false);
      configuration.setCallSettersOnNulls(true);
      configuration.setJdbcTypeForNull(JdbcType.NULL);
      configuration.setDefaultFetchSize(100);
    };
  }
}
