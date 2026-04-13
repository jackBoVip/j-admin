package com.jadmin.iam;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
    "spring.cloud.nacos.config.enabled=false",
    "spring.cloud.nacos.discovery.enabled=false",
    "spring.config.import=",
    "jadmin.security.jwt.secret=test-jwt-secret-key-test-jwt-secret-key"
})
@Testcontainers(disabledWithoutDocker = true)
class IamCenterDatabaseIntegrationTest {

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
  private JdbcTemplate jdbcTemplate;

  @Autowired
  private WebApplicationContext webApplicationContext;

  @BeforeEach
  void setUpMockMvc() {
    this.mockMvc = MockMvcBuilders.webAppContextSetup(this.webApplicationContext)
        .apply(springSecurity())
        .build();
  }

  @Test
  void menusCanBeRebuiltFromDatabaseAfterCacheEviction() throws Exception {
    JsonNode firstResponse = objectMapper.readTree(mockMvc.perform(get("/iam/menus/tree").with(demoJwt()))
        .andExpect(status().isOk())
        .andReturn().getResponse().getContentAsByteArray());

    assertThat(firstResponse.path("data")).hasSize(4);
    assertThat(firstResponse.path("data").get(1).path("routeKey").asText()).isEqualTo("j-mf03110-user-center");
    assertThat(firstResponse.path("data").get(1).path("titleKey").asText()).isEqualTo("menu.users");
    assertThat(firstResponse.path("data").get(1).path("auth")).hasSize(1);
    assertThat(firstResponse.path("data").get(1).path("auth").get(0).asText())
        .isEqualTo("app:j-mf03110-user-center:view");

    jdbcTemplate.update(
        "UPDATE iam_menu SET title_key = ?, updated_at = CURRENT_TIMESTAMP(3) WHERE tenant_id = ? AND menu_key = ?",
        "menu.users.v2",
        "tenant-default",
        "j-mf03110-user-center"
    );

    JsonNode cachedResponse = objectMapper.readTree(mockMvc.perform(get("/iam/menus/tree").with(demoJwt()))
        .andExpect(status().isOk())
        .andReturn().getResponse().getContentAsByteArray());
    assertThat(cachedResponse.path("data").get(1).path("titleKey").asText()).isEqualTo("menu.users");

    mockMvc.perform(delete("/iam/cache/current-user").with(demoJwt()))
        .andExpect(status().isOk());

    JsonNode refreshedResponse = objectMapper.readTree(mockMvc.perform(get("/iam/menus/tree").with(demoJwt()))
        .andExpect(status().isOk())
        .andReturn().getResponse().getContentAsByteArray());
    assertThat(refreshedResponse.path("data").get(1).path("titleKey").asText()).isEqualTo("menu.users.v2");
  }

  @Test
  void pageLevelPermissionsFilterChildMenuNodes() throws Exception {
    JsonNode response = objectMapper.readTree(mockMvc.perform(get("/iam/menus/tree").with(demoJwt(List.of(
            "app:j-mf03110-user-center:view",
            "page:j-mf03110-user-center:overview:view",
            "app:j-mf04110-order-center:view",
            "page:j-mf04110-order-center:overview:view",
            "app:j-mf01110-system-admin:view",
            "page:j-mf01110-system-admin:overview:view"
        ))))
        .andExpect(status().isOk())
        .andReturn().getResponse().getContentAsByteArray());

    JsonNode userMenu = response.path("data").get(1);
    assertThat(userMenu.path("children")).hasSize(1);
    assertThat(userMenu.path("children").get(0).path("routeKey").asText())
        .isEqualTo("j-mf03110-user-center:overview");
  }

  private RequestPostProcessor demoJwt() {
    return demoJwt(List.of(
        "app:j-mf03110-user-center:view",
        "page:j-mf03110-user-center:overview:view",
        "page:j-mf03110-user-center:details:view",
        "action:j-mf03110-user-center:send-message:use",
        "app:j-mf04110-order-center:view",
        "page:j-mf04110-order-center:overview:view",
        "page:j-mf04110-order-center:details:view",
        "action:j-mf04110-order-center:push-status:use",
        "app:j-mf01110-system-admin:view",
        "page:j-mf01110-system-admin:overview:view",
        "page:j-mf01110-system-admin:details:view",
        "action:j-mf01110-system-admin:push-event:use",
        "action:j-mf01110-system-admin:toggle-feature:use"
    ));
  }

  private RequestPostProcessor demoJwt(List<String> permissions) {
    return jwt().jwt(jwt -> jwt
        .subject("user-demo-admin")
        .claim("account", "demo-admin")
        .claim("username", "demo-admin")
        .claim("display_name", "Demo Admin")
        .claim("tenant_id", "tenant-default")
        .claim("sid", "sid-iam-test")
        .claim("roles", List.of("admin"))
        .claim("permissions", permissions));
  }
}
