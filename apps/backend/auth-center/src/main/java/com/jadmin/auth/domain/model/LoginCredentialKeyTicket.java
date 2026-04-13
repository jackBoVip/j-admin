package com.jadmin.auth.domain.model;

/**
 * 表示登录凭证解密所需的短时效私钥票据。
 *
 * @param keyId 私钥票据 ID
 * @param privateKeyPkcs8Base64 PKCS#8 私钥 Base64 文本
 * @param expiresAt 过期时间
 */
public record LoginCredentialKeyTicket(
    String keyId,
    String privateKeyPkcs8Base64,
    String expiresAt
) {
}
