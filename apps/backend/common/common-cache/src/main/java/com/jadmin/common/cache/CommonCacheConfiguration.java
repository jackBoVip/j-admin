package com.jadmin.common.cache;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;
import org.springframework.data.redis.connection.Message;
import org.springframework.data.redis.connection.MessageListener;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.listener.PatternTopic;
import org.springframework.data.redis.listener.RedisMessageListenerContainer;

/**
 * 装配缓存基座所需的执行器、策略与监听器。
 */

@AutoConfiguration
public class CommonCacheConfiguration {

  private static final Logger log = LoggerFactory.getLogger(CommonCacheConfiguration.class);

  @Bean(destroyMethod = "close")
  @ConditionalOnMissingBean(name = "cacheRefreshExecutor")
  ExecutorService cacheRefreshExecutor() {
    return Executors.newThreadPerTaskExecutor(Thread.ofVirtual().name("cache-refresh-", 0).factory());
  }

  @Bean
  @ConditionalOnMissingBean
  CacheBackoffPolicy cacheBackoffPolicy() {
    return CacheBackoffPolicy.standard();
  }

  @Bean
  @ConditionalOnMissingBean
  RedisMessageListenerContainer redisMessageListenerContainer(RedisConnectionFactory factory) {
    RedisMessageListenerContainer container = new RedisMessageListenerContainer();
    container.setConnectionFactory(factory);
    container.addMessageListener(new LoggingEvictionListener(), new PatternTopic(CacheEvictionTopic.CHANNEL));
    return container;
  }

  static final class LoggingEvictionListener implements MessageListener {
    /**
     * 记录收到的缓存失效广播消息。
     *
     * @param message Redis 消息体
     * @param pattern 订阅模式
     */

    @Override
    public void onMessage(Message message, byte[] pattern) {
      log.debug("Received cache eviction message: {}", message.toString());
    }
  }
}
