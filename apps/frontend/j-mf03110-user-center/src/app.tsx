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
import {
  actionKeys,
  createPermissionChecker,
  getAccessibleRouteKeysFromPermissions,
  resolveFirstAccessibleChildPath,
  routeKeys,
  userCenterRoutePaths,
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
  'app:j-mf03110-user-center:view',
  'page:j-mf03110-user-center:overview:view',
  'page:j-mf03110-user-center:details:view',
  'action:j-mf03110-user-center:send-message:use',
];

const fallbackBridge: ShellBridgeSnapshot = {
  theme: 'default',
  language: 'zh-CN',
  permissions: fallbackPermissions,
  accessibleRouteKeys: getAccessibleRouteKeysFromPermissions(
    fallbackPermissions,
    'j-mf03110-user-center',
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

  const accessibleRouteKeys =
    bridge.accessibleRouteKeys.length > 0
      ? bridge.accessibleRouteKeys
      : getAccessibleRouteKeysFromPermissions(
          bridge.permissions,
          'j-mf03110-user-center',
        );
  const permissionChecker = createPermissionChecker(
    bridge.permissions,
    accessibleRouteKeys,
  );
  const firstAccessibleChildPath = resolveFirstAccessibleChildPath(
    'j-mf03110-user-center',
    accessibleRouteKeys,
  );
  const canOpenDetails = permissionChecker.canRoute(routeKeys.userDetails);
  const canSendMessage = permissionChecker.canAction(
    actionKeys.userSendMessage,
  );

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
              <Space wrap>
                <AccessGuard allowed={canSendMessage}>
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
                </AccessGuard>
                <Button href="http://localhost:7101" target="_blank">
                  Open standalone
                </Button>
                <AccessGuard allowed={canOpenDetails}>
                  <Button
                    type="link"
                    onClick={() => navigate(userCenterRoutePaths.details)}
                  >
                    {t('user:details')}
                  </Button>
                </AccessGuard>
              </Space>
            </Space>
          </section>

          <Routes>
            <Route
              path={userCenterRoutePaths.root}
              element={
                firstAccessibleChildPath ? (
                  <Navigate to={firstAccessibleChildPath} replace />
                ) : (
                  <ForbiddenPage />
                )
              }
            />
            <Route
              path={userCenterRoutePaths.overview}
              element={
                <AccessGuard
                  allowed={permissionChecker.canRoute(routeKeys.userOverview)}
                  fallback={
                    <ForbiddenPage fallbackPath={firstAccessibleChildPath} />
                  }
                >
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
                </AccessGuard>
              }
            />
            <Route
              path={userCenterRoutePaths.details}
              element={
                <AccessGuard
                  allowed={permissionChecker.canRoute(routeKeys.userDetails)}
                  fallback={
                    <ForbiddenPage fallbackPath={firstAccessibleChildPath} />
                  }
                >
                  <PageSurface title={t('user:details')}>
                    <Alert
                      type="info"
                      showIcon
                      message="Permission-aware routing"
                      description="当前页面只会在宿主已激活并且页级权限满足时显示，未授权直链会展示 403。"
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
        <UserWorkspace i18n={i18n} />
      </BrowserRouter>
    </I18nextProvider>
  );
}
