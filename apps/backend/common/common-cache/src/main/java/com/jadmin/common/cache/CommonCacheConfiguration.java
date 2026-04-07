package com.jadmin.common.cache;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.Message;
import org.springframework.data.redis.connection.MessageListener;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.listener.PatternTopic;
import org.springframework.data.redis.listener.RedisMessageListenerContainer;

@Configuration
public class CommonCacheConfiguration {

  private static final Logger log = LoggerFactory.getLogger(CommonCacheConfiguration.class);

  @Bean(destroyMethod = "close")
  ExecutorService cacheRefreshExecutor() {
    return Executors.newThreadPerTaskExecutor(Thread.ofVirtual().name("cache-refresh-", 0).factory());
  }

  @Bean
  CacheBackoffPolicy cacheBackoffPolicy() {
    return CacheBackoffPolicy.standard();
  }

  @Bean
  RedisMessageListenerContainer redisMessageListenerContainer(RedisConnectionFactory factory) {
    RedisMessageListenerContainer container = new RedisMessageListenerContainer();
    container.setConnectionFactory(factory);
    container.addMessageListener(new LoggingEvictionListener(), new PatternTopic(CacheEvictionTopic.CHANNEL));
    return container;
  }

  static final class LoggingEvictionListener implements MessageListener {
    @Override
    public void onMessage(Message message, byte[] pattern) {
      log.debug("Received cache eviction message: {}", message.toString());
    }
  }
}
