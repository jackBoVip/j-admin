import { useEffect, useState } from 'react';

import type { i18n as I18nInstance } from 'i18next';
import {
  Alert,
  Button,
  ConfigProvider,
  List,
  Space,
  Switch,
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
import { systemAdminRoutePaths } from '@j-admin/router';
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
  permissions: ['app:j-mf01110-system-admin:view'],
  userStub: defaultUserStub,
};

function SystemWorkspace({ i18n }: { i18n: I18nInstance }) {
  const { t } = useTranslation(['common', 'system']);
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
                {t('system:title')}
              </Typography.Title>
              <Typography.Text>
                系统应用承载平台设置、插件声明与扩展点预留，是后续管理能力的主要承载体。
              </Typography.Text>
              <Space>
                <Button
                  type="primary"
                  onClick={() =>
                    dispatchToShell({
                      type: 'j-mf01110-system-admin:event',
                      payload: {
                        source: 'j-mf01110-system-admin',
                        pluginSkeleton: true,
                      },
                    })
                  }
                >
                  {t('system:action')}
                </Button>
                <Button href="http://localhost:7103" target="_blank">
                  Open standalone
                </Button>
                <Button
                  type="link"
                  onClick={() => navigate(systemAdminRoutePaths.details)}
                >
                  {t('system:details')}
                </Button>
              </Space>
            </Space>
          </section>

          <Routes>
            <Route
              path={systemAdminRoutePaths.overview}
              element={
                <PageSurface
                  title={t('system:overview')}
                  extra={<StatusTag>{bridge.language}</StatusTag>}
                >
                  <List
                    dataSource={[
                      'Plugin manifest contract',
                      'Locale extension point',
                      'Theme extension point',
                      'Route extension point',
                    ]}
                    renderItem={(item) => <List.Item>{item}</List.Item>}
                  />
                  <Alert
                    type="warning"
                    showIcon
                    message="V1 keeps plugin support as contract only"
                    description="本版只定义扩展点，不引入插件市场、安装分发和安全隔离。"
                  />
                </PageSurface>
              }
            />
            <Route
              path={systemAdminRoutePaths.details}
              element={
                <PageSurface title={t('system:details')}>
                  <Space orientation="vertical" size={12}>
                    <Typography.Text>Feature toggles</Typography.Text>
                    <Space>
                      <Switch checked />
                      <Switch checked />
                      <Switch />
                    </Space>
                  </Space>
                </PageSurface>
              }
            />
            <Route
              path="*"
              element={<Navigate to={systemAdminRoutePaths.overview} replace />}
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
        <SystemWorkspace i18n={i18n} />
      </BrowserRouter>
    </I18nextProvider>
  );
}
