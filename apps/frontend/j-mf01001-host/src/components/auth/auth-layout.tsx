/**
 * @file 认证布局组件。用于承载登录/注册等认证页面的统一壳结构。
 */
import type { PropsWithChildren } from 'react';

import {
  ApartmentOutlined,
  BgColorsOutlined,
  GlobalOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';
import { Button, Card, Dropdown, Space, Typography } from 'antd';
import { useTranslation } from 'react-i18next';

import {
  localeKeys,
  themeNames,
  type LocaleKey,
  type ThemeName,
} from '@j-admin/contracts';
import { useShellStore as useStore } from '@j-admin/store';

/** 认证布局属性。 */
interface AuthLayoutProps extends PropsWithChildren {
  /** 页面标题。 */
  title: string;
  /** 页面副标题。 */
  subtitle: string;
}

/**
 * 认证页面布局组件。
 * @param title - 页面标题。
 * @param subtitle - 页面副标题。
 * @param children - 布局中的认证页面主体内容。
 * @returns 渲染后的认证布局 UI。
 */
export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  const { t } = useTranslation(['auth', 'common', 'preferences']);
  const theme = useStore((state) => state.theme);
  const language = useStore((state) => state.language);
  const motion = useStore((state) => state.motion);
  const setTheme = useStore((state) => state.setTheme);
  const setLanguage = useStore((state) => state.setLanguage);
  const setMotion = useStore((state) => state.setMotion);
  const currentYear = new Date().getFullYear();

  return (
    <div className="auth-shell">
      <div className="auth-shell-grid">
        <section className="auth-hero">
          <div className="auth-hero-topbar">
            <div className="auth-brand-mark">
              <span className="auth-brand-logo" aria-hidden="true">
                <ApartmentOutlined />
              </span>
              <div className="auth-brand-copy">
                <Typography.Text className="auth-brand-eyebrow">
                  {t('auth:brandEyebrow')}
                </Typography.Text>
                <Typography.Title level={2} className="auth-brand-name">
                  {t('common:title')}
                </Typography.Title>
              </div>
            </div>
          </div>

          <div className="auth-hero-main">
            <div className="auth-hero-stage" aria-hidden="true">
              <span className="auth-hero-stage-glow auth-hero-stage-glow-primary" />
              <span className="auth-hero-stage-glow auth-hero-stage-glow-secondary" />
              <span className="auth-hero-cloud auth-hero-cloud-left" />
              <span className="auth-hero-cloud auth-hero-cloud-right" />
              <span className="auth-hero-stage-grid auth-hero-stage-grid-primary" />
              <span className="auth-hero-stage-grid auth-hero-stage-grid-secondary" />
              <div className="auth-hero-platform auth-hero-platform-base" />
              <div className="auth-hero-platform auth-hero-platform-middle" />
              <div className="auth-hero-platform auth-hero-platform-top" />
              <div className="auth-hero-chart">
                <span className="auth-hero-chart-bar auth-hero-chart-bar-sm" />
                <span className="auth-hero-chart-bar auth-hero-chart-bar-md" />
                <span className="auth-hero-chart-bar auth-hero-chart-bar-lg" />
              </div>
              <div className="auth-hero-screen auth-hero-screen-main" />
              <div className="auth-hero-screen auth-hero-screen-side" />
              <div className="auth-hero-pod auth-hero-pod-right" />
              <div className="auth-hero-pod auth-hero-pod-bottom" />
              <div className="auth-hero-orb" />
              <div className="auth-hero-figure">
                <span className="auth-hero-figure-head" />
                <span className="auth-hero-figure-body" />
                <span className="auth-hero-figure-arm auth-hero-figure-arm-left" />
                <span className="auth-hero-figure-arm auth-hero-figure-arm-right" />
                <span className="auth-hero-figure-leg auth-hero-figure-leg-left" />
                <span className="auth-hero-figure-leg auth-hero-figure-leg-right" />
              </div>
              <div className="auth-hero-stage-card auth-hero-stage-card-main" />
              <div className="auth-hero-stage-card auth-hero-stage-card-side" />
              <div className="auth-hero-stage-card auth-hero-stage-card-float" />
            </div>

            <div className="auth-hero-copy">
              <Typography.Title level={1} className="auth-hero-title">
                {t('auth:brandTitle')}
              </Typography.Title>
              <Typography.Paragraph className="auth-hero-description">
                {t('auth:brandDescription')}
              </Typography.Paragraph>

              <div className="auth-hero-meta">
                <span>{t('auth:brandCapabilityTheme')}</span>
                <span>{t('auth:brandCapabilityAuth')}</span>
                <span>{t('auth:brandCapabilityMicro')}</span>
              </div>
            </div>
          </div>
        </section>

        <section className="auth-panel">
          <div className="auth-panel-shell">
            <div className="auth-panel-toolbar">
              <div className="auth-panel-toolbar-group">
                <Dropdown
                  trigger={['click']}
                  menu={{
                    selectable: true,
                    selectedKeys: [theme],
                    items: themeNames.map((themeName) => ({
                      key: themeName,
                      label: t(`preferences:themes.${themeName}.label`),
                    })),
                    onClick: ({ key }) => {
                      setTheme(key as ThemeName);
                    },
                  }}
                >
                  <Button
                    type="text"
                    shape="circle"
                    className="auth-toolbar-button"
                    icon={<BgColorsOutlined />}
                    aria-label={t('preferences:themeLabel')}
                  />
                </Dropdown>

                <Dropdown
                  trigger={['click']}
                  menu={{
                    selectable: true,
                    selectedKeys: [language],
                    items: localeKeys.map((localeKey) => ({
                      key: localeKey,
                      label:
                        localeKey === 'zh-CN'
                          ? t('preferences:languageZhCn')
                          : t('preferences:languageEnUs'),
                    })),
                    onClick: ({ key }) => {
                      setLanguage(key as LocaleKey);
                    },
                  }}
                >
                  <Button
                    type="text"
                    shape="circle"
                    className="auth-toolbar-button"
                    icon={<GlobalOutlined />}
                    aria-label={t('preferences:languageLabel')}
                  />
                </Dropdown>

                <Button
                  type="text"
                  shape="circle"
                  className={`auth-toolbar-button${
                    motion === 'reduced' ? ' auth-toolbar-button-active' : ''
                  }`}
                  icon={<ThunderboltOutlined />}
                  aria-label={t('preferences:motionLabel')}
                  onClick={() => {
                    setMotion(motion === 'standard' ? 'reduced' : 'standard');
                  }}
                />
              </div>
            </div>

            <div className="auth-panel-main">
              <Card variant="borderless" className="auth-panel-card">
                <Space
                  orientation="vertical"
                  size={8}
                  className="auth-panel-header"
                >
                  <Typography.Text className="auth-panel-eyebrow">
                    {t('auth:brandEyebrow')}
                  </Typography.Text>
                  <Typography.Title level={2} className="auth-panel-title">
                    {title}
                  </Typography.Title>
                  <Typography.Paragraph
                    type="secondary"
                    className="auth-panel-subtitle"
                  >
                    {subtitle}
                  </Typography.Paragraph>
                </Space>

                {children}
              </Card>
            </div>

            <div className="auth-panel-footer">
              <Typography.Text type="secondary">
                Copyright © {currentYear} {t('common:title')}
              </Typography.Text>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
