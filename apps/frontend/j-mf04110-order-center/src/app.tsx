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
  Timeline,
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
import { orderCenterRoutePaths } from '@j-admin/router';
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
  permissions: ['app:j-mf04110-order-center:view'],
  userStub: defaultUserStub,
};

function OrderWorkspace({ i18n }: { i18n: I18nInstance }) {
  const { t } = useTranslation(['common', 'order']);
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
                {t('order:title')}
              </Typography.Title>
              <Typography.Text>
                这个子应用演示独立运行和嵌入运行两种模式下的订单工作台与状态同步。
              </Typography.Text>
              <Space>
                <Button
                  type="primary"
                  onClick={() =>
                    dispatchToShell({
                      type: 'j-mf04110-order-center:status',
                      payload: {
                        source: 'j-mf04110-order-center',
                        openOrders: 42,
                      },
                    })
                  }
                >
                  {t('order:action')}
                </Button>
                <Button href="http://localhost:7102" target="_blank">
                  Open standalone
                </Button>
                <Button
                  type="link"
                  onClick={() => navigate(orderCenterRoutePaths.details)}
                >
                  {t('order:details')}
                </Button>
              </Space>
            </Space>
          </section>

          <Routes>
            <Route
              path={orderCenterRoutePaths.overview}
              element={
                <PageSurface
                  title={t('order:overview')}
                  extra={<StatusTag>{bridge.language}</StatusTag>}
                >
                  <Space size={16} wrap>
                    <Card>
                      <Statistic title="Open Orders" value={42} />
                    </Card>
                    <Card>
                      <Statistic
                        title="Same-day Dispatch"
                        value={91}
                        suffix="%"
                      />
                    </Card>
                    <Card>
                      <Statistic title="Returns" value={3} suffix="%" />
                    </Card>
                  </Space>
                  <Descriptions column={1} bordered>
                    <Descriptions.Item label="Operator">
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
              path={orderCenterRoutePaths.details}
              element={
                <PageSurface title={t('order:details')}>
                  <Alert
                    type="success"
                    showIcon
                    message="Micro app route handoff"
                    description="基座只感知 `/apps/order/*`，子应用内部路由交给自己管理。"
                  />
                  <Timeline
                    items={[
                      { children: 'Order created' },
                      { children: 'Warehouse allocated' },
                      { children: 'Carrier picked up' },
                    ]}
                  />
                </PageSurface>
              }
            />
            <Route
              path="*"
              element={<Navigate to={orderCenterRoutePaths.overview} replace />}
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
        <OrderWorkspace i18n={i18n} />
      </BrowserRouter>
    </I18nextProvider>
  );
}
