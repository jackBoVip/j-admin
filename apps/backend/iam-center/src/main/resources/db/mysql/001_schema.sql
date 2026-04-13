CREATE TABLE IF NOT EXISTS iam_menu (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id VARCHAR(64) NOT NULL,
  menu_key VARCHAR(128) NOT NULL,
  parent_id BIGINT UNSIGNED NULL,
  route_key VARCHAR(128) NOT NULL,
  path VARCHAR(255) NOT NULL,
  title VARCHAR(128) NOT NULL,
  title_key VARCHAR(128) NOT NULL,
  icon VARCHAR(64) NULL,
  app_name VARCHAR(128) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uk_iam_menu_tenant_key (tenant_id, menu_key),
  KEY idx_iam_menu_tenant_parent_sort (tenant_id, parent_id, sort_order, id),
  KEY idx_iam_menu_tenant_path (tenant_id, path)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS iam_menu_search_term (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id VARCHAR(64) NOT NULL,
  menu_id BIGINT UNSIGNED NOT NULL,
  search_term VARCHAR(64) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uk_iam_menu_search_term (tenant_id, menu_id, search_term),
  KEY idx_iam_menu_search_term_keyword (tenant_id, search_term)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS iam_menu_permission (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tenant_id VARCHAR(64) NOT NULL,
  menu_id BIGINT UNSIGNED NOT NULL,
  permission_code VARCHAR(128) NOT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uk_iam_menu_permission (tenant_id, menu_id, permission_code),
  KEY idx_iam_menu_permission_permission_menu (permission_code, menu_id),
  KEY idx_iam_menu_permission_tenant_menu (tenant_id, menu_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
