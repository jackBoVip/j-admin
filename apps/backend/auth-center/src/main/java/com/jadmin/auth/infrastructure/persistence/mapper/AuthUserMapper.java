package com.jadmin.auth.infrastructure.persistence.mapper;

import com.jadmin.auth.infrastructure.persistence.model.AuthUserRow;
import java.util.List;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

/**
 * 认证用户读写 Mapper。
 */
@Mapper
public interface AuthUserMapper {

  @Select("""
      SELECT
        id,
        user_id,
        tenant_id,
        account,
        display_name,
        password_hash,
        token_version
      FROM auth_user
      WHERE tenant_id = #{tenantId}
        AND account = #{account}
      LIMIT 1
      """)
  AuthUserRow selectByTenantAndAccount(@Param("tenantId") String tenantId, @Param("account") String account);

  @Select("""
      SELECT r.code
      FROM auth_role r
      INNER JOIN auth_user_role ur ON ur.role_id = r.id
      WHERE ur.user_id = #{userId}
        AND r.tenant_id = #{tenantId}
      ORDER BY r.code
      """)
  List<String> selectRoleCodes(@Param("userId") long userId, @Param("tenantId") String tenantId);

  @Select("""
      SELECT DISTINCT p.code
      FROM auth_permission p
      INNER JOIN auth_role_permission rp ON rp.permission_id = p.id
      INNER JOIN auth_user_role ur ON ur.role_id = rp.role_id
      WHERE ur.user_id = #{userId}
        AND p.tenant_id = #{tenantId}
      ORDER BY p.code
      """)
  List<String> selectPermissionCodes(@Param("userId") long userId, @Param("tenantId") String tenantId);

  @Update("""
      UPDATE auth_user
      SET
        display_name = #{displayName},
        password_hash = #{passwordHash},
        token_version = #{tokenVersion},
        updated_at = CURRENT_TIMESTAMP(3)
      WHERE tenant_id = #{tenantId}
        AND user_id = #{userId}
      """)
  int updateUserSnapshot(
      @Param("userId") String userId,
      @Param("tenantId") String tenantId,
      @Param("displayName") String displayName,
      @Param("passwordHash") String passwordHash,
      @Param("tokenVersion") long tokenVersion
  );
}
