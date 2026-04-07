import { DownOutlined, LogoutOutlined } from '@ant-design/icons';
import { Avatar, Dropdown, Typography, message } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { useShellStore as useStore } from '@j-admin/store';

import { getUserMonogram } from '@/components/preferences/user-monogram';
import { logoutCurrentSession } from '@/services/auth-service';

interface UserChipProps {
  className?: string;
}

export function UserChip({ className }: UserChipProps) {
  const { t } = useTranslation(['auth']);
  const navigate = useNavigate();
  const [messageApi, messageContextHolder] = message.useMessage();
  const userName = useStore((state) => state.userStub.name);
  const authTokens = useStore((state) => state.authTokens);
  const logout = useStore((state) => state.logout);

  return (
    <>
      {messageContextHolder}
      <Dropdown
        trigger={['click']}
        menu={{
          items: [
            {
              key: 'logout',
              icon: <LogoutOutlined />,
              label: t('auth:logout'),
            },
          ],
          onClick: ({ key }) => {
            if (key !== 'logout') {
              return;
            }

            void logoutCurrentSession({
              refreshToken: authTokens?.refreshToken,
            })
              .catch(() => undefined)
              .finally(() => {
                logout();
                messageApi.success(t('auth:logoutSuccess'));
                navigate('/login', { replace: true });
              });
          },
        }}
      >
        <button
          type="button"
          className={`layout-user-card${className ? ` ${className}` : ''}`}
        >
          <Avatar className="layout-user-avatar">
            {getUserMonogram(userName)}
          </Avatar>
          <Typography.Text strong className="layout-user-name">
            {userName}
          </Typography.Text>
          <DownOutlined className="layout-user-chevron" />
        </button>
      </Dropdown>
    </>
  );
}
