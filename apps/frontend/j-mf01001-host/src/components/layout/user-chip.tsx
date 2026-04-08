/**
 * @file 用户下拉入口组件。展示用户名称/首字母并提供退出登录操作。
 */
import { DownOutlined, LogoutOutlined } from '@ant-design/icons';
import { Avatar, Dropdown, Typography, message } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { useShellStore as useStore } from '@j-admin/store';

import { getUserMonogram } from '@/components/preferences/user-monogram';
import { logoutCurrentSession } from '@/services/auth-service';

/** 用户入口属性。 */
interface UserChipProps {
  /** 自定义 className（可选）。 */
  className?: string;
}

/**
 * 用户入口（头像 + 下拉菜单）。
 * @param className - 额外的 className（可选）。
 * @returns 渲染后的用户入口 UI。
 */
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
