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
