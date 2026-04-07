import { useEffect, useState } from 'react';

import type { i18n as I18nInstance } from 'i18next';
import {
  Alert,
  Button,
  Card,
  ConfigProvider,
  Descriptions,
  Space,
  Statistic,
  Typography,
} from 'antd';
import { I18nextProvider, useTranslation } from 'react-i18next';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom';

import { defaultUserStub, type ShellBridgeSnapshot } from '@j-admin/contracts';
import { userCenterRoutePaths } from '@j-admin/router';
import {
  addMicroAppDataListener,
  dispatchToShell,
  getMicroAppBaseRoute,
  getMicroAppData,
  isMicroAppEnvironment,
} from '@j-admin/micro-core';
import { applyTheme, getAntdTheme } from '@j-admin/theme';
import { PageSurface, StatusTag } from '@j-admin/ui';

const fallbackBridge: ShellBridgeSnapshot = {
  theme: 'default',
  language: 'zh-CN',
  permissions: ['app:j-mf03110-user-center:view'],
  userStub: defaultUserStub,
};

function UserWorkspace({ i18n }: { i18n: I18nInstance }) {
  const { t } = useTranslation(['common', 'user']);
  const embedded = isMicroAppEnvironment();
  const navigate = useNavigate();
  const [bridge, setBridge] = useState<ShellBridgeSnapshot>(
    () => getMicroAppData() ?? fallbackBridge,
  );

  useEffect(() => {
    const unsubscribe = addMicroAppDataListener<ShellBridgeSnapshot>((data) => {
      setBridge((current) => ({ ...current, ...data }));
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    applyTheme(bridge.theme);
    void i18n.changeLanguage(bridge.language);
  }, [bridge.language, bridge.theme, i18n]);

  return (
    <ConfigProvider theme={getAntdTheme(bridge.theme)}>
      <div className="child-root">
        <div className="child-stack">
          <section className="child-hero">
            <Space orientation="vertical" size={8}>
              <StatusTag>
                {embedded ? t('common:embedded') : t('common:standalone')}
              </StatusTag>
              <Typography.Title level={2} style={{ margin: 0 }}>
                {t('user:title')}
              </Typography.Title>
              <Typography.Text>
                这个子应用验证 `micro-app`
                路由前缀、主题同步、语言切换以及子应用向基座的事件回传。
              </Typography.Text>
              <Space>
                <Button
                  type="primary"
                  onClick={() =>
                    dispatchToShell({
                      type: 'j-mf03110-user-center:ping',
                      payload: {
                        source: 'j-mf03110-user-center',
                        route: embedded ? getMicroAppBaseRoute() : '/',
                      },
                    })
                  }
                >
                  {t('user:action')}
                </Button>
                <Button href="http://localhost:7101" target="_blank">
                  Open standalone
                </Button>
                <Button
                  type="link"
                  onClick={() => navigate(userCenterRoutePaths.details)}
                >
                  {t('user:details')}
                </Button>
              </Space>
            </Space>
          </section>

          <Routes>
            <Route
              path={userCenterRoutePaths.overview}
              element={
                <PageSurface
                  title={t('user:overview')}
                  extra={<StatusTag>{bridge.language}</StatusTag>}
                >
                  <Space size={16} wrap>
                    <Card>
                      <Statistic title="Teams" value={24} />
                    </Card>
                    <Card>
                      <Statistic title="Pending Invites" value={13} />
                    </Card>
                    <Card>
                      <Statistic title="Enabled Policies" value={8} />
                    </Card>
                  </Space>
                  <Descriptions column={1} bordered>
                    <Descriptions.Item label="User">
                      {bridge.userStub.name}
                    </Descriptions.Item>
                    <Descriptions.Item label="Permissions">
                      {bridge.permissions.join(', ')}
                    </Descriptions.Item>
                  </Descriptions>
                </PageSurface>
              }
            />
            <Route
              path={userCenterRoutePaths.details}
              element={
                <PageSurface title={t('user:details')}>
                  <Alert
                    type="info"
                    showIcon
                    message="Permission skeleton"
                    description="V1 通过本地权限码控制菜单和子应用入口，真实 RBAC 后续由服务端接入。"
                  />
                </PageSurface>
              }
            />
            <Route
              path="*"
              element={<Navigate to={userCenterRoutePaths.overview} replace />}
            />
          </Routes>
        </div>
      </div>
    </ConfigProvider>
  );
}

export function App({ i18n }: { i18n: I18nInstance }) {
  return (
    <I18nextProvider i18n={i18n}>
      <BrowserRouter
        basename={isMicroAppEnvironment() ? getMicroAppBaseRoute() : '/'}
      >
        <UserWorkspace i18n={i18n} />
      </BrowserRouter>
    </I18nextProvider>
  );
}
