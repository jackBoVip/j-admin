package com.jadmin.auth.domain.model;

import java.time.Instant;

/**
 * 表示密码重置验证码及其过期时间。
 */

public record PasswordResetCodePayload(String code, Instant expiresAt) {
}
