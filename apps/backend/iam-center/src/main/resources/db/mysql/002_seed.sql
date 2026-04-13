INSERT INTO iam_menu (
  id,
  tenant_id,
  menu_key,
  parent_id,
  route_key,
  path,
  title,
  title_key,
  icon,
  app_name,
  sort_order
) VALUES
  (100, 'tenant-default', 'dashboard', NULL, 'dashboard', '/dashboard', 'Dashboard', 'menu.dashboard', 'DashboardOutlined', NULL, 10),
  (200, 'tenant-default', 'j-mf03110-user-center', NULL, 'j-mf03110-user-center', '/apps/user', 'User Center', 'menu.users', 'TeamOutlined', 'j-mf03110-user-center', 20),
  (210, 'tenant-default', 'j-mf03110-user-center:overview', 200, 'j-mf03110-user-center:overview', '/apps/user/overview', 'Overview', 'user.overview', 'TeamOutlined', 'j-mf03110-user-center', 10),
  (220, 'tenant-default', 'j-mf03110-user-center:details', 200, 'j-mf03110-user-center:details', '/apps/user/details', 'Details', 'user.details', 'TeamOutlined', 'j-mf03110-user-center', 20),
  (300, 'tenant-default', 'j-mf04110-order-center', NULL, 'j-mf04110-order-center', '/apps/order', 'Order Center', 'menu.orders', 'ShoppingCartOutlined', 'j-mf04110-order-center', 30),
  (310, 'tenant-default', 'j-mf04110-order-center:overview', 300, 'j-mf04110-order-center:overview', '/apps/order/overview', 'Overview', 'order.overview', 'ShoppingCartOutlined', 'j-mf04110-order-center', 10),
  (320, 'tenant-default', 'j-mf04110-order-center:details', 300, 'j-mf04110-order-center:details', '/apps/order/details', 'Details', 'order.details', 'ShoppingCartOutlined', 'j-mf04110-order-center', 20),
  (400, 'tenant-default', 'j-mf01110-system-admin', NULL, 'j-mf01110-system-admin', '/apps/system', 'System Admin', 'menu.system', 'SettingOutlined', 'j-mf01110-system-admin', 40),
  (410, 'tenant-default', 'j-mf01110-system-admin:overview', 400, 'j-mf01110-system-admin:overview', '/apps/system/overview', 'Overview', 'system.overview', 'SettingOutlined', 'j-mf01110-system-admin', 10),
  (420, 'tenant-default', 'j-mf01110-system-admin:details', 400, 'j-mf01110-system-admin:details', '/apps/system/details', 'Details', 'system.details', 'SettingOutlined', 'j-mf01110-system-admin', 20)
ON DUPLICATE KEY UPDATE
  parent_id = VALUES(parent_id),
  route_key = VALUES(route_key),
  path = VALUES(path),
  title = VALUES(title),
  title_key = VALUES(title_key),
  icon = VALUES(icon),
  app_name = VALUES(app_name),
  sort_order = VALUES(sort_order),
  updated_at = CURRENT_TIMESTAMP(3);

INSERT INTO iam_menu_search_term (
  id,
  tenant_id,
  menu_id,
  search_term
) VALUES
  (1000, 'tenant-default', 100, 'dashboard'),
  (1001, 'tenant-default', 100, 'overview'),
  (1002, 'tenant-default', 100, 'host'),
  (1003, 'tenant-default', 100, 'platform'),
  (1100, 'tenant-default', 200, 'user'),
  (1101, 'tenant-default', 200, 'users'),
  (1102, 'tenant-default', 200, 'member'),
  (1110, 'tenant-default', 210, 'user'),
  (1111, 'tenant-default', 210, 'overview'),
  (1112, 'tenant-default', 210, 'member'),
  (1120, 'tenant-default', 220, 'user'),
  (1121, 'tenant-default', 220, 'details'),
  (1122, 'tenant-default', 220, 'permission'),
  (1123, 'tenant-default', 220, 'state'),
  (1200, 'tenant-default', 300, 'order'),
  (1201, 'tenant-default', 300, 'orders'),
  (1210, 'tenant-default', 310, 'order'),
  (1211, 'tenant-default', 310, 'orders'),
  (1212, 'tenant-default', 310, 'overview'),
  (1213, 'tenant-default', 310, 'fulfillment'),
  (1220, 'tenant-default', 320, 'order'),
  (1221, 'tenant-default', 320, 'orders'),
  (1222, 'tenant-default', 320, 'details'),
  (1223, 'tenant-default', 320, 'status'),
  (1300, 'tenant-default', 400, 'system'),
  (1301, 'tenant-default', 400, 'settings'),
  (1310, 'tenant-default', 410, 'system'),
  (1311, 'tenant-default', 410, 'overview'),
  (1312, 'tenant-default', 410, 'settings'),
  (1313, 'tenant-default', 410, 'platform'),
  (1320, 'tenant-default', 420, 'system'),
  (1321, 'tenant-default', 420, 'details'),
  (1322, 'tenant-default', 420, 'plugin'),
  (1323, 'tenant-default', 420, 'extension')
ON DUPLICATE KEY UPDATE
  search_term = VALUES(search_term),
  updated_at = CURRENT_TIMESTAMP(3);

INSERT INTO iam_menu_permission (
  id,
  tenant_id,
  menu_id,
  permission_code
) VALUES
  (2000, 'tenant-default', 200, 'app:j-mf03110-user-center:view'),
  (2001, 'tenant-default', 210, 'page:j-mf03110-user-center:overview:view'),
  (2002, 'tenant-default', 220, 'page:j-mf03110-user-center:details:view'),
  (2010, 'tenant-default', 300, 'app:j-mf04110-order-center:view'),
  (2011, 'tenant-default', 310, 'page:j-mf04110-order-center:overview:view'),
  (2012, 'tenant-default', 320, 'page:j-mf04110-order-center:details:view'),
  (2020, 'tenant-default', 400, 'app:j-mf01110-system-admin:view'),
  (2021, 'tenant-default', 410, 'page:j-mf01110-system-admin:overview:view'),
  (2022, 'tenant-default', 420, 'page:j-mf01110-system-admin:details:view')
ON DUPLICATE KEY UPDATE
  permission_code = VALUES(permission_code),
  updated_at = CURRENT_TIMESTAMP(3);
