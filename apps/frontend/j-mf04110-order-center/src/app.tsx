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
import {
  actionKeys,
  createPermissionChecker,
  getAccessibleRouteKeysFromPermissions,
  orderCenterRoutePaths,
  resolveFirstAccessibleChildPath,
  routeKeys,
} from '@j-admin/router';
import {
  addMicroAppDataListener,
  dispatchToShell,
  getMicroAppBaseRoute,
  getMicroAppData,
  isMicroAppEnvironment,
} from '@j-admin/micro-core';
import { applyTheme, getAntdTheme } from '@j-admin/theme';
import { AccessGuard, PageStatus, PageSurface, StatusTag } from '@j-admin/ui';

const fallbackPermissions = [
  'app:j-mf04110-order-center:view',
  'page:j-mf04110-order-center:overview:view',
  'page:j-mf04110-order-center:details:view',
  'action:j-mf04110-order-center:push-status:use',
];

const fallbackBridge: ShellBridgeSnapshot = {
  theme: 'default',
  language: 'zh-CN',
  permissions: fallbackPermissions,
  accessibleRouteKeys: getAccessibleRouteKeysFromPermissions(
    fallbackPermissions,
    'j-mf04110-order-center',
  ),
  userStub: defaultUserStub,
};

function ForbiddenPage({ fallbackPath }: { fallbackPath?: string }) {
  const { t } = useTranslation(['common']);
  const navigate = useNavigate();

  return (
    <PageStatus
      title={t('common:forbiddenTitle')}
      description={t('common:forbiddenSubtitle')}
      extra={
        <Space wrap style={{ justifyContent: 'center' }}>
          {fallbackPath ? (
            <Button
              type="primary"
              onClick={() => {
                navigate(fallbackPath, { replace: true });
              }}
            >
              {t('common:backToFirstPage')}
            </Button>
          ) : null}
          <Button
            onClick={() => {
              navigate('/', { replace: true });
            }}
          >
            {t('common:backToHome')}
          </Button>
        </Space>
      }
    />
  );
}

function NotFoundPage() {
  const { t } = useTranslation(['common']);
  const navigate = useNavigate();

  return (
    <PageStatus
      title={t('common:notFoundTitle')}
      description={t('common:notFoundSubtitle')}
      extra={
        <Button
          type="primary"
          onClick={() => {
            navigate('/', { replace: true });
          }}
        >
          {t('common:backToHome')}
        </Button>
      }
    />
  );
}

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

  const accessibleRouteKeys =
    bridge.accessibleRouteKeys.length > 0
      ? bridge.accessibleRouteKeys
      : getAccessibleRouteKeysFromPermissions(
          bridge.permissions,
          'j-mf04110-order-center',
        );
  const permissionChecker = createPermissionChecker(
    bridge.permissions,
    accessibleRouteKeys,
  );
  const firstAccessibleChildPath = resolveFirstAccessibleChildPath(
    'j-mf04110-order-center',
    accessibleRouteKeys,
  );
  const canOpenDetails = permissionChecker.canRoute(routeKeys.orderDetails);
  const canPushStatus = permissionChecker.canAction(actionKeys.orderPushStatus);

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
              <Space wrap>
                <AccessGuard allowed={canPushStatus}>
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
                </AccessGuard>
                <Button href="http://localhost:7102" target="_blank">
                  Open standalone
                </Button>
                <AccessGuard allowed={canOpenDetails}>
                  <Button
                    type="link"
                    onClick={() => navigate(orderCenterRoutePaths.details)}
                  >
                    {t('order:details')}
                  </Button>
                </AccessGuard>
              </Space>
            </Space>
          </section>

          <Routes>
            <Route
              path={orderCenterRoutePaths.root}
              element={
                firstAccessibleChildPath ? (
                  <Navigate to={firstAccessibleChildPath} replace />
                ) : (
                  <ForbiddenPage />
                )
              }
            />
            <Route
              path={orderCenterRoutePaths.overview}
              element={
                <AccessGuard
                  allowed={permissionChecker.canRoute(routeKeys.orderOverview)}
                  fallback={
                    <ForbiddenPage fallbackPath={firstAccessibleChildPath} />
                  }
                >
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
                </AccessGuard>
              }
            />
            <Route
              path={orderCenterRoutePaths.details}
              element={
                <AccessGuard
                  allowed={permissionChecker.canRoute(routeKeys.orderDetails)}
                  fallback={
                    <ForbiddenPage fallbackPath={firstAccessibleChildPath} />
                  }
                >
                  <PageSurface title={t('order:details')}>
                    <Alert
                      type="success"
                      showIcon
                      message="Dynamic route activation"
                      description="只有宿主下发并通过校验的订单页路由才会在子应用内可达，未知路径会显示 404。"
                    />
                    <Timeline
                      items={[
                        { children: 'Order created' },
                        { children: 'Warehouse allocated' },
                        { children: 'Carrier picked up' },
                      ]}
                    />
                  </PageSurface>
                </AccessGuard>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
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
