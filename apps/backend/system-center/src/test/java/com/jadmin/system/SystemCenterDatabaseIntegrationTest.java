package com.jadmin.system;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.containers.GenericContainer;
import org.testcontainers.containers.MySQLContainer;
import org.testcontainers.utility.DockerImageName;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
    "spring.cloud.nacos.config.enabled=false",
    "spring.cloud.nacos.discovery.enabled=false",
    "spring.config.import=",
    "jadmin.security.jwt.secret=test-jwt-secret-key-test-jwt-secret-key"
})
@Testcontainers(disabledWithoutDocker = true)
class SystemCenterDatabaseIntegrationTest {

  @Container
  private static final MySQLContainer<?> MYSQL = mysqlContainer();
  @Container
  private static final GenericContainer<?> REDIS = redisContainer();

  @SuppressWarnings("resource")
  private static MySQLContainer<?> mysqlContainer() {
    return new MySQLContainer<>("mysql:8.4.0")
        .withDatabaseName("j_admin")
        .withUsername("test")
        .withPassword("test");
  }

  @SuppressWarnings("resource")
  private static GenericContainer<?> redisContainer() {
    return new GenericContainer<>(DockerImageName.parse("redis:8.0"))
        .withExposedPorts(6379);
  }

  @DynamicPropertySource
  static void registerProperties(DynamicPropertyRegistry registry) {
    registry.add("MYSQL_HOST", MYSQL::getHost);
    registry.add("MYSQL_PORT", () -> MYSQL.getMappedPort(3306));
    registry.add("MYSQL_DATABASE", MYSQL::getDatabaseName);
    registry.add("MYSQL_USERNAME", MYSQL::getUsername);
    registry.add("MYSQL_PASSWORD", MYSQL::getPassword);
    registry.add("REDIS_HOST", REDIS::getHost);
    registry.add("REDIS_PORT", () -> REDIS.getMappedPort(6379));
    registry.add("REDIS_PASSWORD", () -> "");
    registry.add("SQL_INIT_MODE", () -> "always");
  }

  private MockMvc mockMvc;

  @Autowired
  private ObjectMapper objectMapper;

  @Autowired
  private WebApplicationContext webApplicationContext;

  @BeforeEach
  void setUpMockMvc() {
    this.mockMvc = MockMvcBuilders.webAppContextSetup(this.webApplicationContext)
        .apply(springSecurity())
        .build();
  }

  @Test
  void returnsSeededDictionaryAndLogData() throws Exception {
    JsonNode region = objectMapper.readTree(mockMvc.perform(get("/system/dicts/region").with(demoJwt()))
        .andExpect(status().isOk())
        .andReturn().getResponse().getContentAsByteArray());
    assertThat(region.path("data")).hasSize(2);

    JsonNode noticeLevel = objectMapper.readTree(mockMvc.perform(get("/system/dicts/notice-level").with(demoJwt()))
        .andExpect(status().isOk())
        .andReturn().getResponse().getContentAsByteArray());
    assertThat(noticeLevel.path("data").get(0).path("value").asText()).isEqualTo("info");

    JsonNode loginLogs = objectMapper.readTree(mockMvc.perform(get("/system/login-logs").with(demoJwt()))
        .andExpect(status().isOk())
        .andReturn().getResponse().getContentAsByteArray());
    assertThat(loginLogs.path("data").get(0).path("account").asText()).isEqualTo("demo-admin");

    JsonNode operLogs = objectMapper.readTree(mockMvc.perform(get("/system/oper-logs").with(demoJwt()))
        .andExpect(status().isOk())
        .andReturn().getResponse().getContentAsByteArray());
    assertThat(operLogs.path("data").get(0).path("action").asText()).isEqualTo("menu:query");

    JsonNode auditLogs = objectMapper.readTree(mockMvc.perform(get("/system/audit-logs").with(demoJwt()))
        .andExpect(status().isOk())
        .andReturn().getResponse().getContentAsByteArray());
    assertThat(auditLogs.path("data").get(0).path("action").asText()).isEqualTo("role:update");
  }

  private RequestPostProcessor demoJwt() {
    return jwt().jwt(jwt -> jwt
        .subject("user-demo-admin")
        .claim("account", "demo-admin")
        .claim("username", "demo-admin")
        .claim("display_name", "Demo Admin")
        .claim("tenant_id", "tenant-default")
        .claim("sid", "sid-system-test")
        .claim("roles", List.of("admin"))
        .claim("permissions", List.of(
            "app:j-mf03110-user-center:view",
            "app:j-mf04110-order-center:view",
            "app:j-mf01110-system-admin:view"
        )));
  }
}
