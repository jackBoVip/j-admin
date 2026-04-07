import type { CSSProperties, PropsWithChildren } from 'react';

import { Typography } from 'antd';

interface PreferencesSectionProps extends PropsWithChildren {
  title: string;
  description: string;
  delay?: number;
}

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
