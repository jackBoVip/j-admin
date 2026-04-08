/**
 * @file Dashboard 页面组件。展示主机准备状态与子应用最新消息。
 */
import { Badge, Card, Col, Row, Space, Typography } from 'antd';
import { useTranslation } from 'react-i18next';

import type { MicroAppMessage } from '@j-admin/micro-core';
import { PageSurface, StatusTag } from '@j-admin/ui';

/** Dashboard 页属性。 */
interface DashboardPageProps {
  /** 子应用通过桥接通道上报的最新消息。 */
  lastMessage: MicroAppMessage | undefined;
}

/**
 * Dashboard 页。
 * @param lastMessage - 子应用最新消息（可能为 `undefined`）。
 * @returns 渲染结果。
 */
export function DashboardPage({ lastMessage }: DashboardPageProps) {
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
          Host 负责布局、导航、状态分发与微应用装载，V1
          使用本地配置完成路由、权限和国际化骨架。
        </Typography.Text>
      </PageSurface>

      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <Card>
            <Typography.Text type="secondary">
              {t('menu:users')}
            </Typography.Text>
            <Typography.Title level={3} style={{ marginTop: 8 }}>
              User App
            </Typography.Title>
            <Typography.Text>主从路由、权限码和消息通道基线。</Typography.Text>
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Typography.Text type="secondary">
              {t('menu:orders')}
            </Typography.Text>
            <Typography.Title level={3} style={{ marginTop: 8 }}>
              Order App
            </Typography.Title>
            <Typography.Text>独立运行与嵌入运行双模式验证。</Typography.Text>
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Typography.Text type="secondary">
              {t('menu:system')}
            </Typography.Text>
            <Typography.Title level={3} style={{ marginTop: 8 }}>
              System App
            </Typography.Title>
            <Typography.Text>
              设置管理、插件扩展点和平台能力骨架。
            </Typography.Text>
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
