/**
 * @file 基座通用展示组件：品牌区、页面卡片容器、状态标签。
 * @packageDocumentation
 */

import type { PropsWithChildren, ReactNode } from 'react';

import { Card, Space, Tag, Typography } from 'antd';

/**
 * 左上角品牌展示：主标题「j-admin」与副标题。
 * @param props.subtitle - 副标题文案
 * @returns 品牌标识组件
 */
export function BrandMark({ subtitle }: { subtitle: string }) {
  return (
    <Space orientation="vertical" size={0}>
      <Typography.Title level={4} style={{ margin: 0 }}>
        j-admin
      </Typography.Title>
      <Typography.Text type="secondary">{subtitle}</Typography.Text>
    </Space>
  );
}

/**
 * 页面内容区外层：Ant Design `Card`，标题区与正文网格布局。
 * @param props.title - 卡片标题
 * @param props.extra - 标题右侧附加内容
 * @param props.children - 卡片主体
 * @returns 页面内容卡片组件
 */
export function PageSurface({
  title,
  extra,
  children,
}: PropsWithChildren<{ title: ReactNode; extra?: ReactNode }>) {
  return (
    <Card
      title={title}
      extra={extra}
      styles={{
        body: {
          display: 'grid',
          gap: 16,
        },
      }}
    >
      {children}
    </Card>
  );
}

/**
 * 圆角蓝色状态/说明用标签。
 * @param props.children - 标签内文本或节点
 * @returns 状态标签组件
 */
export function StatusTag({ children }: PropsWithChildren) {
  return (
    <Tag color="blue" style={{ borderRadius: 999 }}>
      {children}
    </Tag>
  );
}

/**
 * 按权限/条件决定是否渲染内容。
 * @param props.allowed - 是否允许渲染
 * @param props.fallback - 不允许时的兜底内容
 * @param props.children - 允许时展示的内容
 * @returns 条件渲染结果
 */
export function AccessGuard({
  allowed,
  fallback = null,
  children,
}: PropsWithChildren<{ allowed: boolean; fallback?: ReactNode }>) {
  return allowed ? children : fallback;
}

/**
 * 通用页面状态展示卡片，用于 403/404/配置错误等结果页。
 * @param props.title - 主标题
 * @param props.description - 辅助说明
 * @param props.extra - 底部附加操作
 * @returns 页面状态卡片
 */
export function PageStatus({
  title,
  description,
  extra,
}: {
  title: ReactNode;
  description?: ReactNode;
  extra?: ReactNode;
}) {
  return (
    <Card>
      <Space
        direction="vertical"
        size={12}
        style={{ width: '100%', textAlign: 'center', padding: '24px 8px' }}
      >
        <Typography.Title level={3} style={{ margin: 0 }}>
          {title}
        </Typography.Title>
        {description ? (
          <Typography.Paragraph
            type="secondary"
            style={{ margin: 0, maxWidth: 560, alignSelf: 'center' }}
          >
            {description}
          </Typography.Paragraph>
        ) : null}
        {extra}
      </Space>
    </Card>
  );
}
