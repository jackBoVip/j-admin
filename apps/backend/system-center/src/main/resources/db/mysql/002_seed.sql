INSERT INTO system_dict_type (
  id,
  tenant_id,
  type_code,
  type_name,
  status
) VALUES
  (1001, 'tenant-default', 'region', 'Region', 1),
  (1002, 'tenant-default', 'notice-level', 'Notice Level', 1)
ON DUPLICATE KEY UPDATE
  type_name = VALUES(type_name),
  status = VALUES(status),
  updated_at = CURRENT_TIMESTAMP(3);

INSERT INTO system_dict_item (
  id,
  tenant_id,
  type_code,
  item_value,
  item_label,
  sort_order,
  status
) VALUES
  (2001, 'tenant-default', 'region', 'CN-SH', 'Shanghai', 10, 1),
  (2002, 'tenant-default', 'region', 'CN-BJ', 'Beijing', 20, 1),
  (2011, 'tenant-default', 'notice-level', 'info', 'Info', 10, 1),
  (2012, 'tenant-default', 'notice-level', 'warning', 'Warning', 20, 1)
ON DUPLICATE KEY UPDATE
  item_label = VALUES(item_label),
  sort_order = VALUES(sort_order),
  status = VALUES(status),
  updated_at = CURRENT_TIMESTAMP(3);

INSERT INTO system_login_log (
  id,
  tenant_id,
  account,
  user_id,
  source_ip,
  success,
  failure_reason,
  created_at,
  updated_at
) VALUES (
  900001,
  'tenant-default',
  'demo-admin',
  'user-demo-admin',
  '127.0.0.1',
  1,
  NULL,
  '2026-04-10 00:00:00.000',
  '2026-04-10 00:00:00.000'
) ON DUPLICATE KEY UPDATE
  source_ip = VALUES(source_ip),
  success = VALUES(success),
  failure_reason = VALUES(failure_reason),
  updated_at = CURRENT_TIMESTAMP(3);

INSERT INTO system_oper_log (
  id,
  tenant_id,
  action,
  operator_account,
  success,
  detail_json,
  created_at,
  updated_at
) VALUES (
  910001,
  'tenant-default',
  'menu:query',
  'demo-admin',
  1,
  JSON_OBJECT('source', 'seed'),
  '2026-04-10 00:00:00.000',
  '2026-04-10 00:00:00.000'
) ON DUPLICATE KEY UPDATE
  success = VALUES(success),
  detail_json = VALUES(detail_json),
  updated_at = CURRENT_TIMESTAMP(3);

INSERT INTO system_audit_log (
  id,
  tenant_id,
  action,
  operator_account,
  success,
  detail_json,
  created_at,
  updated_at
) VALUES (
  920001,
  'tenant-default',
  'role:update',
  'demo-admin',
  1,
  JSON_OBJECT('source', 'seed'),
  '2026-04-10 00:00:00.000',
  '2026-04-10 00:00:00.000'
) ON DUPLICATE KEY UPDATE
  success = VALUES(success),
  detail_json = VALUES(detail_json),
  updated_at = CURRENT_TIMESTAMP(3);
