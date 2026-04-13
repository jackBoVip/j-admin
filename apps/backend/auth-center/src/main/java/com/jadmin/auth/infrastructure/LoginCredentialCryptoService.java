package com.jadmin.auth.infrastructure;

import com.jadmin.auth.api.dto.AuthDtos.LoginCredentialChallenge;
import com.jadmin.auth.api.dto.AuthDtos.LoginCredentialEnvelope;
import com.jadmin.auth.api.dto.AuthDtos.LoginRequest;
import com.jadmin.auth.api.error.AuthErrorCode;
import com.jadmin.auth.domain.model.LoginCredentialKeyTicket;
import com.jadmin.auth.domain.model.LoginCredentialPayload;
import java.security.GeneralSecurityException;
import java.security.KeyFactory;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.PrivateKey;
import java.security.spec.PKCS8EncodedKeySpec;
import java.security.spec.MGF1ParameterSpec;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Locale;
import java.util.Objects;
import java.util.UUID;
import javax.crypto.Cipher;
import javax.crypto.spec.OAEPParameterSpec;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.PSource;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

/**
 * 负责登录凭证公钥挑战的生成，以及密文凭证的解密校验。
 */
@Component
public class LoginCredentialCryptoService {

  private static final Duration CHALLENGE_TTL = Duration.ofMinutes(2);
  private static final int RSA_KEY_SIZE = 2048;
  private static final int GCM_TAG_LENGTH_BITS = 128;
  private static final String RSA_ALGORITHM = "RSA";
  private static final String RSA_TRANSFORMATION = "RSA/ECB/OAEPWithSHA-256AndMGF1Padding";
  private static final String AES_ALGORITHM = "AES";
  private static final String AES_TRANSFORMATION = "AES/GCM/NoPadding";
  private static final OAEPParameterSpec RSA_OAEP_PARAMETER_SPEC = new OAEPParameterSpec(
      "SHA-256",
      "MGF1",
      MGF1ParameterSpec.SHA256,
      PSource.PSpecified.DEFAULT
  );

  private final LoginCredentialKeyStore keyStore;
  private final ObjectMapper objectMapper;

  public LoginCredentialCryptoService(
      LoginCredentialKeyStore keyStore,
      ObjectMapper objectMapper
  ) {
    this.keyStore = keyStore;
    this.objectMapper = objectMapper;
  }

  /**
   * 生成一个短时效登录凭证公钥挑战。
   *
   * @return 前端可用于加密账号密码的挑战信息
   */
  public LoginCredentialChallenge issueChallenge() {
    try {
      KeyPairGenerator keyPairGenerator = KeyPairGenerator.getInstance(RSA_ALGORITHM);
      keyPairGenerator.initialize(RSA_KEY_SIZE);
      KeyPair keyPair = keyPairGenerator.generateKeyPair();

      String keyId = "login-key-" + UUID.randomUUID();
      Instant expiresAt = Instant.now().plus(CHALLENGE_TTL);
      keyStore.save(new LoginCredentialKeyTicket(
          keyId,
          encodeBase64(keyPair.getPrivate().getEncoded()),
          expiresAt.toString()
      ));
      return new LoginCredentialChallenge(
          keyId,
          encodeBase64(keyPair.getPublic().getEncoded()),
          expiresAt.toString()
      );
    } catch (GeneralSecurityException exception) {
      throw new IllegalStateException("Failed to issue login credential challenge", exception);
    }
  }

  /**
   * 解析登录请求中的账号凭证。仅接受带有短时效挑战的密文信封。
   *
   * @param request 登录请求
   * @return 解析后的登录账号凭证
   */
  public LoginCredentialPayload resolve(LoginRequest request) {
    if (request.credentialEnvelope() == null || !hasText(request.credentialKeyId())) {
      throw AuthErrorCode.INVALID_CREDENTIALS.exception();
    }

    if (hasText(request.password())) {
      throw AuthErrorCode.INVALID_CREDENTIALS.exception();
    }

    return decrypt(request);
  }

  private LoginCredentialPayload decrypt(LoginRequest request) {
    LoginCredentialKeyTicket ticket = keyStore.take(request.credentialKeyId());
    if (ticket == null || isExpired(ticket.expiresAt())) {
      throw AuthErrorCode.INVALID_CREDENTIALS.exception();
    }

    LoginCredentialEnvelope envelope = request.credentialEnvelope();
    if (
        envelope == null ||
            !hasText(envelope.encryptedKey()) ||
            !hasText(envelope.iv()) ||
            !hasText(envelope.ciphertext())
    ) {
      throw AuthErrorCode.INVALID_CREDENTIALS.exception();
    }

    try {
      PrivateKey privateKey = KeyFactory.getInstance(RSA_ALGORITHM).generatePrivate(
          new PKCS8EncodedKeySpec(Base64.getDecoder().decode(ticket.privateKeyPkcs8Base64()))
      );
      Cipher keyCipher = Cipher.getInstance(RSA_TRANSFORMATION);
      // Web Crypto uses SHA-256 for both OAEP digest and MGF1 digest.
      keyCipher.init(Cipher.DECRYPT_MODE, privateKey, RSA_OAEP_PARAMETER_SPEC);
      byte[] aesKey = keyCipher.doFinal(Base64.getDecoder().decode(envelope.encryptedKey()));

      Cipher payloadCipher = Cipher.getInstance(AES_TRANSFORMATION);
      payloadCipher.init(
          Cipher.DECRYPT_MODE,
          new SecretKeySpec(aesKey, AES_ALGORITHM),
          new GCMParameterSpec(GCM_TAG_LENGTH_BITS, Base64.getDecoder().decode(envelope.iv()))
      );

      byte[] plaintext = payloadCipher.doFinal(Base64.getDecoder().decode(envelope.ciphertext()));
      LoginCredentialPayload payload = objectMapper.readValue(plaintext, LoginCredentialPayload.class);
      validatePayloadBinding(payload, request);
      return payload;
    } catch (Exception exception) {
      throw AuthErrorCode.INVALID_CREDENTIALS.exception();
    }
  }

  private void validatePayloadBinding(LoginCredentialPayload payload, LoginRequest request) {
    if (!hasText(payload.account()) || !hasText(payload.password())) {
      throw AuthErrorCode.INVALID_CREDENTIALS.exception();
    }

    if (!Objects.equals(trimToNull(payload.captchaId()), trimToNull(request.captchaId()))) {
      throw AuthErrorCode.INVALID_CREDENTIALS.exception();
    }

    if (!Objects.equals(normalizeProvider(payload.provider()), normalizeProvider(request.provider()))) {
      throw AuthErrorCode.INVALID_CREDENTIALS.exception();
    }
  }

  private boolean isExpired(String expiresAt) {
    return !hasText(expiresAt) || Instant.parse(expiresAt).isBefore(Instant.now());
  }

  private String encodeBase64(byte[] bytes) {
    return Base64.getEncoder().encodeToString(bytes);
  }

  private boolean hasText(String value) {
    return value != null && !value.isBlank();
  }

  private String trimToNull(String value) {
    if (!hasText(value)) {
      return null;
    }
    return value.trim();
  }

  private String normalizeProvider(String value) {
    String provider = trimToNull(value);
    return provider == null ? "password" : provider.toLowerCase(Locale.ROOT);
  }
}
