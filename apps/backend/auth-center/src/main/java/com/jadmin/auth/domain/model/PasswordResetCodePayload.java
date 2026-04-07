package com.jadmin.auth.domain.model;

import java.time.Instant;

public record PasswordResetCodePayload(String code, Instant expiresAt) {
}
