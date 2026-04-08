/**
 * @file 账号概览组件。展示用户名称、角色列表与浏览器存储提示。
 */
import { Avatar, Tag, Typography } from 'antd';
import { useTranslation } from 'react-i18next';

import type { UserStub } from '@j-admin/contracts';

import { getUserMonogram } from './user-monogram';

/** 账号概览属性。 */
interface AccountSummaryProps {
  /** 用户信息（名称与角色用于渲染）。 */
  user: UserStub;
}

/**
 * 账号概览卡片。
 * @param user - 用户信息，用于展示名称与角色。
 * @returns 渲染后的账号概览 UI。
 */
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
