import { Avatar, Tag, Typography } from 'antd';
import { useTranslation } from 'react-i18next';

import type { UserStub } from '@j-admin/contracts';

import { getUserMonogram } from './user-monogram';

interface AccountSummaryProps {
  user: UserStub;
}

export function AccountSummary({ user }: AccountSummaryProps) {
  const { t } = useTranslation(['preferences']);

  return (
    <div className="preferences-account-card">
      <div className="preferences-account-head">
        <Avatar className="preferences-account-avatar">
          {getUserMonogram(user.name)}
        </Avatar>
        <div>
          <Typography.Text strong className="preferences-label">
            {user.name}
          </Typography.Text>
          <br />
          <Typography.Text type="secondary" className="preferences-description">
            {t('preferences:browserStorageHint')}
          </Typography.Text>
        </div>
      </div>
      <div className="preferences-switch-copy">
        <Typography.Text strong className="preferences-label">
          {t('preferences:accountRoles')}
        </Typography.Text>
        <div className="preferences-role-list">
          {user.roles.map((role) => (
            <Tag key={role} variant="filled">
              {t(`preferences:roles.${role}`, { defaultValue: role })}
            </Tag>
          ))}
        </div>
      </div>
    </div>
  );
}
