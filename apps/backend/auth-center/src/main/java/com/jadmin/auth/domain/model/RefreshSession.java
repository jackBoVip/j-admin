package com.jadmin.auth.domain.model;

import com.jadmin.auth.interfaces.dto.AuthDtos.AuthSession;

/**
 * 表示刷新令牌绑定的会话快照与令牌版本。
 */

public record RefreshSession(AuthSession session, long tokenVersion) {
}
