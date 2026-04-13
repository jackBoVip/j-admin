package com.jadmin.iam.infrastructure.persistence.mapper;

import com.jadmin.iam.infrastructure.persistence.model.IamMenuPermissionRow;
import com.jadmin.iam.infrastructure.persistence.model.IamMenuRow;
import com.jadmin.iam.infrastructure.persistence.model.IamMenuSearchTermRow;
import java.util.List;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

/**
 * IAM 菜单 Mapper。
 */
@Mapper
public interface IamMenuMapper {

  @Select("""
      SELECT
        id,
        parent_id,
        menu_key,
        route_key,
        path,
        title,
        title_key,
        icon,
        app_name,
        sort_order
      FROM iam_menu
      WHERE tenant_id = #{tenantId}
      ORDER BY COALESCE(parent_id, 0), sort_order, id
      """)
  List<IamMenuRow> selectMenus(@Param("tenantId") String tenantId);

  @Select("""
      SELECT menu_id, search_term
      FROM iam_menu_search_term
      WHERE tenant_id = #{tenantId}
      ORDER BY menu_id, id
      """)
  List<IamMenuSearchTermRow> selectSearchTerms(@Param("tenantId") String tenantId);

  @Select("""
      SELECT menu_id, permission_code
      FROM iam_menu_permission
      WHERE tenant_id = #{tenantId}
      ORDER BY menu_id, permission_code
      """)
  List<IamMenuPermissionRow> selectPermissions(@Param("tenantId") String tenantId);
}
