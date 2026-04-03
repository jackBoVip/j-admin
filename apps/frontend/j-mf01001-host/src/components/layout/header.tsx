import {
  ApartmentOutlined,
  BgColorsOutlined,
  GlobalOutlined,
} from '@ant-design/icons';
import { Select, Space, Typography } from 'antd';
import { useTranslation } from 'react-i18next';

import { localeKeys, type LocaleKey, type ThemeName } from '@j-admin/contracts';
import { themeOptions } from '@j-admin/theme/presets';
import { StatusTag } from '@j-admin/ui';

interface HeaderProps {
  theme: ThemeName;
  language: LocaleKey;
  userName: string;
  onThemeChange: (theme: ThemeName) => void;
  onLanguageChange: (language: LocaleKey) => void;
}

export function Header({
  theme,
  language,
  userName,
  onThemeChange,
  onLanguageChange,
}: HeaderProps) {
  const { t } = useTranslation(['common']);

  return (
    <header className="layout-header">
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
            onThemeChange(nextTheme as ThemeName);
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
            onLanguageChange(nextLanguage as LocaleKey);
          }}
        />
        <StatusTag>{userName}</StatusTag>
      </Space>
    </header>
  );
}
