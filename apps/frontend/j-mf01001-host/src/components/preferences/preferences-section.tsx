/**
 * @file 偏好设置章节组件。提供标题/描述与带动画延迟的内容容器。
 */
import type { CSSProperties, PropsWithChildren } from 'react';

import { Typography } from 'antd';

/** 偏好章节属性。 */
interface PreferencesSectionProps extends PropsWithChildren {
  /** 标题文本。 */
  title: string;
  /** 描述文本。 */
  description: string;
  /** 动画延迟（毫秒）。 */
  delay?: number;
}

/**
 * 偏好设置章节区块。
 * @param title - 标题文本。
 * @param description - 描述文本。
 * @param delay - 动画延迟（毫秒）。
 * @param children - 章节内容。
 * @returns 渲染后的章节 UI。
 */
export function PreferencesSection({
  title,
  description,
  delay = 0,
  children,
}: PreferencesSectionProps) {
  return (
    <section
      className="preferences-section"
      style={{ '--preferences-delay': `${delay}ms` } as CSSProperties}
    >
      <div className="preferences-section-heading">
        <Typography.Text strong className="preferences-section-title">
          {title}
        </Typography.Text>
        <Typography.Text
          type="secondary"
          className="preferences-section-description"
        >
          {description}
        </Typography.Text>
      </div>
      {children}
    </section>
  );
}
