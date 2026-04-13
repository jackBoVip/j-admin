package com.jadmin.auth;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jadmin.common.cache.CacheKeys;
import java.security.KeyFactory;
import java.security.PublicKey;
import java.security.spec.MGF1ParameterSpec;
import java.security.spec.X509EncodedKeySpec;
import java.util.Base64;
import java.util.Map;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.OAEPParameterSpec;
import javax.crypto.spec.PSource;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.MethodOrderer;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.containers.GenericContainer;
import org.testcontainers.containers.MySQLContainer;
import org.testcontainers.utility.DockerImageName;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
    "spring.cloud.nacos.config.enabled=false",
    "spring.cloud.nacos.discovery.enabled=false",
    "spring.config.import=",
    "jadmin.security.jwt.secret=test-jwt-secret-key-test-jwt-secret-key"
})
@Testcontainers(disabledWithoutDocker = true)
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class AuthCenterDatabaseIntegrationTest {

  private static final OAEPParameterSpec OAEP_PARAMETER_SPEC = new OAEPParameterSpec(
      "SHA-256",
      "MGF1",
      MGF1ParameterSpec.SHA256,
      PSource.PSpecified.DEFAULT
  );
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
  private StringRedisTemplate stringRedisTemplate;

  @Autowired
  private WebApplicationContext webApplicationContext;

  @BeforeEach
  void setUpMockMvc() {
    this.mockMvc = MockMvcBuilders.webAppContextSetup(this.webApplicationContext)
        .apply(springSecurity())
        .build();
  }

  @Test
  @Order(1)
  void rejectsPlaintextLoginPayload() throws Exception {
    CaptchaState captchaState = createVerifiedCaptcha();

    mockMvc.perform(post("/auth/login")
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsBytes(Map.of(
                "account", "demo-admin",
                "provider", "password",
                "password", "Admin@12345",
                "captchaId", captchaState.captchaId()
            ))))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.code").value("AUTH-1001"));
  }

  @Test
  @Order(2)
  void failedLoginIncrementsRedisCounterAndWritesFailureLog() throws Exception {
    CaptchaState captchaState = createVerifiedCaptcha();
    JsonNode challenge = fetchLoginChallenge();

    mockMvc.perform(post("/auth/login")
            .contentType(MediaType.APPLICATION_JSON)
            .content(buildEncryptedLoginPayload(
                challenge,
                captchaState.captchaId(),
                "demo-admin",
                "BadPassword!1"
            )))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.code").value("AUTH-1001"));

    String counterValue = stringRedisTemplate.opsForValue()
        .get(CacheKeys.authLoginFail("tenant-default", "demo-admin"));
    Integer failureCount = jdbcTemplate.queryForObject(
        "SELECT COUNT(*) FROM system_login_log WHERE tenant_id = ? AND account = ? AND success = 0",
        Integer.class,
        "tenant-default",
        "demo-admin"
    );

    assertThat(counterValue).isEqualTo("1");
    assertThat(failureCount).isNotNull();
    assertThat(failureCount).isGreaterThanOrEqualTo(1);
  }

  @Test
  @Order(3)
  void supportsEncryptedLoginRefreshCurrentUserAndPasswordReset() throws Exception {
    LoginTokens tokens = performEncryptedLogin("demo-admin", "Admin@12345");

    mockMvc.perform(get("/auth/current-user")
            .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokens.accessToken()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.session.account").value("demo-admin"))
        .andExpect(jsonPath("$.data.session.user.roles[0]").value("admin"))
        .andExpect(jsonPath("$.data.session.permissions").isArray())
        .andExpect(jsonPath("$.data.session.permissions[?(@ == 'app:j-mf03110-user-center:view')]").exists())
        .andExpect(jsonPath("$.data.session.permissions[?(@ == 'page:j-mf03110-user-center:overview:view')]").exists())
        .andExpect(jsonPath("$.data.session.permissions[?(@ == 'action:j-mf01110-system-admin:toggle-feature:use')]").exists());

    JsonNode loginResponse = objectMapper.readTree(mockMvc.perform(post("/auth/refresh")
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsBytes(Map.of(
                "refreshToken", tokens.refreshToken()
            ))))
        .andExpect(status().isOk())
        .andReturn().getResponse().getContentAsByteArray());
    assertThat(loginResponse.path("data").path("tokens").path("accessToken").asText()).isNotBlank();

    mockMvc.perform(post("/auth/password-reset/code")
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsBytes(Map.of("account", "demo-admin"))))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.demoCode").value("246810"));

    mockMvc.perform(post("/auth/password-reset/verify")
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsBytes(Map.of(
                "account", "demo-admin",
                "code", "246810"
            ))))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.account").value("demo-admin"));

    mockMvc.perform(post("/auth/password-reset/confirm")
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsBytes(Map.of(
                "account", "demo-admin",
                "code", "246810",
                "password", "Admin@67890"
            ))))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.account").value("demo-admin"));

    LoginTokens nextTokens = performEncryptedLogin("demo-admin", "Admin@67890");
    assertThat(nextTokens.accessToken()).isNotBlank();
  }

  private LoginTokens performEncryptedLogin(String account, String password) throws Exception {
    CaptchaState captchaState = createVerifiedCaptcha();
    JsonNode challenge = fetchLoginChallenge();
    JsonNode response = objectMapper.readTree(mockMvc.perform(post("/auth/login")
            .contentType(MediaType.APPLICATION_JSON)
            .content(buildEncryptedLoginPayload(challenge, captchaState.captchaId(), account, password)))
        .andExpect(status().isOk())
        .andReturn().getResponse().getContentAsByteArray());
    return new LoginTokens(
        response.path("data").path("tokens").path("accessToken").asText(),
        response.path("data").path("tokens").path("refreshToken").asText()
    );
  }

  private JsonNode fetchLoginChallenge() throws Exception {
    return objectMapper.readTree(mockMvc.perform(get("/auth/login/challenge"))
        .andExpect(status().isOk())
        .andReturn().getResponse().getContentAsByteArray()).path("data");
  }

  private CaptchaState createVerifiedCaptcha() throws Exception {
    JsonNode challenge = objectMapper.readTree(mockMvc.perform(post("/auth/captcha/challenge"))
        .andExpect(status().isOk())
        .andReturn().getResponse().getContentAsByteArray()).path("data");
    String captchaId = challenge.path("id").asText();
    int targetX = challenge.path("targetX").asInt();

    mockMvc.perform(post("/auth/captcha/verify")
            .contentType(MediaType.APPLICATION_JSON)
            .content(objectMapper.writeValueAsBytes(Map.of(
                "challengeId", captchaId,
                "value", targetX
            ))))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.verified").value(true));

    return new CaptchaState(captchaId, targetX);
  }

  private byte[] buildEncryptedLoginPayload(
      JsonNode challenge,
      String captchaId,
      String account,
      String password
  ) throws Exception {
    PublicKey publicKey = KeyFactory.getInstance("RSA").generatePublic(
        new X509EncodedKeySpec(Base64.getDecoder().decode(challenge.path("publicKey").asText()))
    );
    KeyGenerator keyGenerator = KeyGenerator.getInstance("AES");
    keyGenerator.init(256);
    SecretKey aesKey = keyGenerator.generateKey();
    byte[] iv = new byte[12];
    java.security.SecureRandom.getInstanceStrong().nextBytes(iv);

    byte[] plaintext = objectMapper.writeValueAsBytes(Map.of(
        "account", account,
        "password", password,
        "captchaId", captchaId,
        "provider", "password"
    ));

    Cipher payloadCipher = Cipher.getInstance("AES/GCM/NoPadding");
    payloadCipher.init(Cipher.ENCRYPT_MODE, aesKey, new GCMParameterSpec(128, iv));
    byte[] ciphertext = payloadCipher.doFinal(plaintext);

    Cipher keyCipher = Cipher.getInstance("RSA/ECB/OAEPWithSHA-256AndMGF1Padding");
    keyCipher.init(Cipher.ENCRYPT_MODE, publicKey, OAEP_PARAMETER_SPEC);
    byte[] encryptedKey = keyCipher.doFinal(aesKey.getEncoded());

    return objectMapper.writeValueAsBytes(Map.of(
        "account", "",
        "provider", "password",
        "captchaId", captchaId,
        "credentialKeyId", challenge.path("keyId").asText(),
        "credentialEnvelope", Map.of(
            "encryptedKey", Base64.getEncoder().encodeToString(encryptedKey),
            "iv", Base64.getEncoder().encodeToString(iv),
            "ciphertext", Base64.getEncoder().encodeToString(ciphertext)
        )
    ));
  }

  private record CaptchaState(String captchaId, int targetX) {
  }

  private record LoginTokens(String accessToken, String refreshToken) {
  }
}
