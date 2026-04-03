import { useEffect, useMemo, useState, startTransition } from 'react';

import {
  ApartmentOutlined,
  BgColorsOutlined,
  DashboardOutlined,
  GlobalOutlined,
  SettingOutlined,
  ShoppingCartOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import type { i18n as I18nInstance } from 'i18next';
import {
  Badge,
  Button,
  Card,
  Col,
  ConfigProvider,
  Layout,
  Menu,
  Row,
  Select,
  Space,
  Tabs,
  Typography,
} from 'antd';
import { I18nextProvider, useTranslation } from 'react-i18next';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';

import { localeKeys, type LocaleKey, type MenuNode, type ThemeName } from '@j-admin/contracts';
import {
  type MicroAppMessage,
  MicroAppContainer,
  registerMicroApps,
  startMicroApp,
} from '@j-admin/micro-core';
import { appDefinitions, createAppManifests, findManifestByPath, localMenuTree } from '@j-admin/router';
import { useShellStore } from '@j-admin/store';
import { applyTheme, getAntdTheme, themeOptions } from '@j-admin/theme';
import { BrandMark, PageSurface, StatusTag } from '@j-admin/ui';

import { microAppEntries } from './config/entries';

const iconMap = {
  ApartmentOutlined: <ApartmentOutlined />,
  BgColorsOutlined: <BgColorsOutlined />,
  DashboardOutlined: <DashboardOutlined />,
  SettingOutlined: <SettingOutlined />,
  ShoppingCartOutlined: <ShoppingCartOutlined />,
  TeamOutlined: <TeamOutlined />,
};

function hasPermission(menu: MenuNode, permissions: string[]) {
  if (!menu.auth || menu.auth.length === 0) {
    return true;
  }

  return menu.auth.some((permission) => permissions.includes(permission));
}

function DashboardPage({
  lastMessage,
}: {
  lastMessage: MicroAppMessage | undefined;
}) {
  const { t } = useTranslation(['common', 'menu']);

  return (
    <Space orientation="vertical" size={20} style={{ width: '100%' }}>
      <PageSurface
        title={
          <Space size={12}>
            <Badge color="var(--color-primary)" />
            <Typography.Text strong>{t('common:title')}</Typography.Text>
          </Space>
        }
        extra={<StatusTag>micro-app ready</StatusTag>}
      >
        <Typography.Text type="secondary">
          Host 负责布局、导航、状态分发与微应用装载，V1 使用本地配置完成路由、权限和国际化骨架。
        </Typography.Text>
      </PageSurface>

      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <Card>
            <Typography.Text type="secondary">{t('menu:users')}</Typography.Text>
            <Typography.Title level={3} style={{ marginTop: 8 }}>
              User App
            </Typography.Title>
            <Typography.Text>主从路由、权限码和消息通道基线。</Typography.Text>
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Typography.Text type="secondary">{t('menu:orders')}</Typography.Text>
            <Typography.Title level={3} style={{ marginTop: 8 }}>
              Order App
            </Typography.Title>
            <Typography.Text>独立运行与嵌入运行双模式验证。</Typography.Text>
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Typography.Text type="secondary">{t('menu:system')}</Typography.Text>
            <Typography.Title level={3} style={{ marginTop: 8 }}>
              System App
            </Typography.Title>
            <Typography.Text>设置管理、插件扩展点和平台能力骨架。</Typography.Text>
          </Card>
        </Col>
      </Row>

      <PageSurface title="Latest Child Message">
        {lastMessage ? (
          <Space orientation="vertical" size={4}>
            <Typography.Text strong>{lastMessage.type}</Typography.Text>
            <Typography.Paragraph style={{ marginBottom: 0 }}>
              {JSON.stringify(lastMessage.payload, null, 2)}
            </Typography.Paragraph>
          </Space>
        ) : (
          <Typography.Text type="secondary">
            子应用通过 `window.microApp.dispatch` 发送的最新消息会显示在这里。
          </Typography.Text>
        )}
      </PageSurface>
    </Space>
  );
}

function ShellWorkspace({ i18n }: { i18n: I18nInstance }) {
  const manifests = useMemo(() => createAppManifests(microAppEntries), []);
  const manifestRegistry = useMemo(() => registerMicroApps(manifests), [manifests]);

  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation(['common', 'menu']);

  const theme = useShellStore((state) => state.theme);
  const language = useShellStore((state) => state.language);
  const permissions = useShellStore((state) => state.permissions);
  const userStub = useShellStore((state) => state.userStub);
  const tabs = useShellStore((state) => state.tabs);
  const setTheme = useShellStore((state) => state.setTheme);
  const setLanguage = useShellStore((state) => state.setLanguage);
  const addTab = useShellStore((state) => state.addTab);
  const removeTab = useShellStore((state) => state.removeTab);

  const [lastMessage, setLastMessage] = useState<MicroAppMessage>();
  const dashboardTabTitle = t('menu:dashboard');

  useEffect(() => {
    startMicroApp();
  }, []);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    void i18n.changeLanguage(language);
  }, [i18n, language]);

  useEffect(() => {
    const currentManifest = findManifestByPath(manifests, location.pathname);

    if (currentManifest) {
      addTab({
        key: currentManifest.name,
        title: currentManifest.title,
        path: location.pathname,
        closable: true,
      });
      return;
    }

    if (location.pathname === '/dashboard') {
      addTab({
        key: 'dashboard',
        title: dashboardTabTitle,
        path: '/dashboard',
        closable: false,
      });
    }
  }, [addTab, dashboardTabTitle, location.pathname, manifests]);

  const menuItems = localMenuTree.filter((menu) => hasPermission(menu, permissions)).map((menu) => ({
    key: menu.key,
    icon: menu.icon ? iconMap[menu.icon as keyof typeof iconMap] : undefined,
    label: t(menu.title),
    onClick: () => navigate(menu.path),
  }));

  const selectedMenuKey =
    location.pathname === '/dashboard'
      ? 'dashboard'
      : appDefinitions.find((definition) => location.pathname.startsWith(definition.routeBase))?.name;

  const activeTabKey =
    location.pathname === '/dashboard'
      ? 'dashboard'
      : appDefinitions.find((definition) => location.pathname.startsWith(definition.routeBase))?.name;

  const hostData = {
    theme,
    language,
    permissions,
    userStub,
  };

  return (
    <ConfigProvider theme={getAntdTheme(theme)}>
      <Layout className="shell-root">
        <Layout className="shell-frame">
          <Layout.Sider width={272} className="shell-sidebar" theme="light">
            <div style={{ padding: 24 }}>
              <BrandMark subtitle="micro-app host" />
            </div>
            <Menu mode="inline" selectedKeys={selectedMenuKey ? [selectedMenuKey] : []} items={menuItems} className="shell-menu" />
          </Layout.Sider>
          <Layout>
            <Layout.Header className="shell-header">
              <Space size={16} align="center">
                <ApartmentOutlined style={{ color: 'var(--color-primary)' }} />
                <Typography.Title level={4} style={{ margin: 0 }}>
                  {t('common:title')}
                </Typography.Title>
              </Space>
              <Space wrap size={12}>
                <Select
                  value={theme}
                  options={themeOptions}
                  style={{ minWidth: 150 }}
                  prefix={<BgColorsOutlined />}
                  onChange={(nextTheme) => {
                    startTransition(() => {
                      setTheme(nextTheme as ThemeName);
                    });
                  }}
                />
                <Select
                  value={language}
                  style={{ minWidth: 130 }}
                  prefix={<GlobalOutlined />}
                  options={localeKeys.map((localeKey) => ({
                    value: localeKey,
                    label: localeKey,
                  }))}
                  onChange={(nextLanguage) => {
                    startTransition(() => {
                      setLanguage(nextLanguage as LocaleKey);
                    });
                  }}
                />
                <StatusTag>{userStub.name}</StatusTag>
              </Space>
            </Layout.Header>
            <Layout.Content className="shell-content">
              <Tabs
                className="shell-tabs"
                activeKey={activeTabKey}
                items={tabs.map((tab) => ({
                  key: tab.key,
                  label: tab.title,
                  closable: tab.closable,
                }))}
                onChange={(key) => {
                  const target = tabs.find((tab) => tab.key === key);
                  if (target) {
                    navigate(target.path);
                  }
                }}
                onEdit={(targetKey, action) => {
                  if (action === 'remove' && typeof targetKey === 'string') {
                    removeTab(targetKey);
                    if (activeTabKey === targetKey) {
                      navigate('/dashboard');
                    }
                  }
                }}
                type="editable-card"
                hideAdd
              />

              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<DashboardPage lastMessage={lastMessage} />} />
                {appDefinitions.map((definition) => {
                  const manifest = manifestRegistry[definition.name];

                  return (
                    <Route
                      key={definition.name}
                      path={`${definition.routeBase}/*`}
                      element={
                        <Card className="micro-app-host">
                          <MicroAppContainer
                            manifest={manifest}
                            data={hostData}
                            onDataChange={(message) => {
                              setLastMessage(message);
                            }}
                            fallback={
                              <Button type="default" href={manifest.entry} target="_blank">
                                Open child app directly
                              </Button>
                            }
                          />
                        </Card>
                      }
                    />
                  );
                })}
              </Routes>
            </Layout.Content>
          </Layout>
        </Layout>
      </Layout>
    </ConfigProvider>
  );
}

export function App({ i18n }: { i18n: I18nInstance }) {
  return (
    <I18nextProvider i18n={i18n}>
      <BrowserRouter>
        <ShellWorkspace i18n={i18n} />
      </BrowserRouter>
    </I18nextProvider>
  );
}
