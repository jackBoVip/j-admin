package com.jadmin.auth.domain.model;

/**
 * 表示登录时加密传输的账号凭证载荷。
 *
 * @param account 登录账号
 * @param password 登录密码
 * @param captchaId 已验证的验证码挑战 ID
 * @param provider 登录提供方
 */
public record LoginCredentialPayload(
    String account,
    String password,
    String captchaId,
    String provider
) {
}
