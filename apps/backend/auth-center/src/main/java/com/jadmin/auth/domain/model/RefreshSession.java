package com.jadmin.auth.domain.model;

import com.jadmin.auth.interfaces.dto.AuthDtos.AuthSession;

public record RefreshSession(AuthSession session, long tokenVersion) {
}
