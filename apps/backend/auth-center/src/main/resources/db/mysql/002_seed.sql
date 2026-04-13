INSERT INTO auth_role (
  id,
  tenant_id,
  code,
  name,
  description
) VALUES (
  2001,
  'tenant-default',
  'admin',
  'Administrator',
  'Default admin role for local and cluster smoke tests'
) ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  description = VALUES(description),
  updated_at = CURRENT_TIMESTAMP(3);

INSERT INTO auth_permission (
  id,
  tenant_id,
  code,
  name,
  description
) VALUES
  (3001, 'tenant-default', 'app:j-mf03110-user-center:view', 'User Center View', 'Access user center micro frontend'),
  (3002, 'tenant-default', 'app:j-mf04110-order-center:view', 'Order Center View', 'Access order center micro frontend'),
  (3003, 'tenant-default', 'app:j-mf01110-system-admin:view', 'System Admin View', 'Access system administration micro frontend'),
  (3004, 'tenant-default', 'page:j-mf03110-user-center:overview:view', 'User Overview View', 'Access user center overview page'),
  (3005, 'tenant-default', 'page:j-mf03110-user-center:details:view', 'User Details View', 'Access user center details page'),
  (3006, 'tenant-default', 'page:j-mf04110-order-center:overview:view', 'Order Overview View', 'Access order center overview page'),
  (3007, 'tenant-default', 'page:j-mf04110-order-center:details:view', 'Order Details View', 'Access order center details page'),
  (3008, 'tenant-default', 'page:j-mf01110-system-admin:overview:view', 'System Overview View', 'Access system admin overview page'),
  (3009, 'tenant-default', 'page:j-mf01110-system-admin:details:view', 'System Details View', 'Access system admin details page'),
  (3010, 'tenant-default', 'action:j-mf03110-user-center:send-message:use', 'User Send Message Action', 'Use the user center event action'),
  (3011, 'tenant-default', 'action:j-mf04110-order-center:push-status:use', 'Order Push Status Action', 'Use the order center status push action'),
  (3012, 'tenant-default', 'action:j-mf01110-system-admin:push-event:use', 'System Push Event Action', 'Use the system admin event action'),
  (3013, 'tenant-default', 'action:j-mf01110-system-admin:toggle-feature:use', 'System Toggle Feature Action', 'Use the system admin feature toggle action')
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  description = VALUES(description),
  updated_at = CURRENT_TIMESTAMP(3);

INSERT INTO auth_user (
  id,
  tenant_id,
  user_id,
  account,
  display_name,
  password_hash,
  token_version
) VALUES (
  1001,
  'tenant-default',
  'user-demo-admin',
  'demo-admin',
  'Demo Admin',
  '$2y$10$ZCSKdfRhDbq.5fTPAeGkyeF9j/qOppUmutnC6LmYW8RkcJOxWWYOy',
  1
) ON DUPLICATE KEY UPDATE
  display_name = VALUES(display_name),
  password_hash = VALUES(password_hash),
  token_version = VALUES(token_version),
  updated_at = CURRENT_TIMESTAMP(3);

INSERT INTO auth_user_role (
  id,
  tenant_id,
  user_id,
  role_id
) VALUES (
  4001,
  'tenant-default',
  1001,
  2001
) ON DUPLICATE KEY UPDATE
  role_id = VALUES(role_id),
  updated_at = CURRENT_TIMESTAMP(3);

INSERT INTO auth_role_permission (
  id,
  tenant_id,
  role_id,
  permission_id
) VALUES
  (5001, 'tenant-default', 2001, 3001),
  (5002, 'tenant-default', 2001, 3002),
  (5003, 'tenant-default', 2001, 3003),
  (5004, 'tenant-default', 2001, 3004),
  (5005, 'tenant-default', 2001, 3005),
  (5006, 'tenant-default', 2001, 3006),
  (5007, 'tenant-default', 2001, 3007),
  (5008, 'tenant-default', 2001, 3008),
  (5009, 'tenant-default', 2001, 3009),
  (5010, 'tenant-default', 2001, 3010),
  (5011, 'tenant-default', 2001, 3011),
  (5012, 'tenant-default', 2001, 3012),
  (5013, 'tenant-default', 2001, 3013)
ON DUPLICATE KEY UPDATE
  permission_id = VALUES(permission_id),
  updated_at = CURRENT_TIMESTAMP(3);
