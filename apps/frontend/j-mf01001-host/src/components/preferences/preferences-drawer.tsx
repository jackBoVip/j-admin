/**
 * @file 偏好设置抽屉组件。用于展示并重置主题、布局与通知/账号相关设置。
 */
import { useEffect, useRef, useState } from 'react';

import { CloseOutlined, ReloadOutlined } from '@ant-design/icons';
import { Button, Drawer, Segmented, Tabs, Tooltip, Typography } from 'antd';
import { useTranslation } from 'react-i18next';

import { localeKeys, type LocaleKey } from '@j-admin/contracts';
import { useShellStore as useStore } from '@j-admin/store';

import { AccountSummary } from './account-summary';
import { LayoutPresetPreviewGrid } from './layout-preset-preview-grid';
import { PreferenceSwitchRow } from './preference-switch-row';
import { PreferencesSection } from './preferences-section';
import { ThemePresetGrid } from './theme-preset-grid';

/** 偏好设置抽屉属性。 */
interface PreferencesDrawerProps {
  /** 抽屉是否打开。 */
  open: boolean;
  /** 关闭抽屉的回调。 */
  onClose: () => void;
}

/**
 * 偏好设置抽屉。
 * @param open - 抽屉是否打开。
 * @param onClose - 关闭抽屉回调。
 * @returns 渲染后的偏好抽屉 UI。
 */
export function PreferencesDrawer({ open, onClose }: PreferencesDrawerProps) {
  const { t } = useTranslation(['preferences']);
  const resetSpinTimeoutRef = useRef<number | undefined>(undefined);
  const [resetSpinning, setResetSpinning] = useState(false);

  const theme = useStore((state) => state.theme);
  const layoutPreset = useStore((state) => state.layoutPreset);
  const language = useStore((state) => state.language);
  const notificationsBadge = useStore((state) => state.notificationsBadge);
  const user = useStore((state) => state.userStub);
  const setTheme = useStore((state) => state.setTheme);
  const setLayoutPreset = useStore((state) => state.setLayoutPreset);
  const setLanguage = useStore((state) => state.setLanguage);
  const setNotificationsBadge = useStore(
    (state) => state.setNotificationsBadge,
  );
  const resetPreferences = useStore((state) => state.resetPreferences);

  useEffect(
    () => () => {
      if (resetSpinTimeoutRef.current) {
        window.clearTimeout(resetSpinTimeoutRef.current);
      }
    },
    [],
  );

  const handleReset = () => {
    resetPreferences();

    if (resetSpinTimeoutRef.current) {
      window.clearTimeout(resetSpinTimeoutRef.current);
    }

    setResetSpinning(false);

    window.requestAnimationFrame(() => {
      setResetSpinning(true);
      resetSpinTimeoutRef.current = window.setTimeout(() => {
        setResetSpinning(false);
      }, 620);
    });
  };

  return (
    <Drawer
      open={open}
      placement="right"
      width={460}
      closable={false}
      destroyOnHidden
      onClose={onClose}
      mask={{ closable: true, blur: true }}
      classNames={{
        root: 'preferences-drawer-root',
        mask: 'preferences-drawer-mask',
        section: 'preferences-drawer-panel',
        header: 'preferences-drawer-header',
        body: 'preferences-drawer-body',
      }}
      extra={
        <div className="preferences-header-actions">
          <Tooltip title={t('preferences:reset')}>
            <Button
              type="text"
              shape="circle"
              className={`preferences-reset-button${
                resetSpinning ? ' preferences-reset-button-spinning' : ''
              }`}
              icon={<ReloadOutlined className="preferences-reset-icon" />}
              aria-label={t('preferences:reset')}
              onClick={handleReset}
            />
          </Tooltip>
          <Button
            type="text"
            shape="circle"
            className="preferences-close-button"
            icon={<CloseOutlined />}
            aria-label={t('preferences:done')}
            onClick={onClose}
          />
        </div>
      }
      title={
        <div className="preferences-header-content">
          <div className="preferences-title-group">
            <Typography.Title
              level={4}
              style={{ margin: 0 }}
              className="preferences-summary-title"
            >
              {t('preferences:title')}
            </Typography.Title>
            <span className="preferences-summary-hint">
              {t('preferences:browserStorageHint')}
            </span>
          </div>
        </div>
      }
      styles={{
        mask: {
          background: 'transparent',
        },
      }}
    >
      <Tabs
        size="small"
        className="preferences-tabs"
        animated={{ inkBar: true, tabPane: false }}
        items={[
          {
            key: 'appearance',
            label: t('preferences:appearanceTitle'),
            children: (
              <div className="preferences-tab-panel">
                <PreferencesSection
                  title={t('preferences:languageLabel')}
                  description={t('preferences:languageDescription')}
                  delay={0}
                >
                  <Segmented<LocaleKey>
                    block
                    shape="round"
                    className="preferences-segmented"
                    value={language}
                    options={localeKeys.map((localeKey) => ({
                      value: localeKey,
                      label:
                        localeKey === 'zh-CN'
                          ? t('preferences:languageZhCn')
                          : t('preferences:languageEnUs'),
                    }))}
                    onChange={(nextLanguage) => {
                      setLanguage(nextLanguage);
                    }}
                  />
                </PreferencesSection>
                <PreferencesSection
                  title={t('preferences:themeLabel')}
                  description={t('preferences:themeDescription')}
                  delay={20}
                >
                  <ThemePresetGrid value={theme} onChange={setTheme} />
                </PreferencesSection>
              </div>
            ),
          },
          {
            key: 'workspace',
            label: t('preferences:workspaceTitle'),
            children: (
              <div className="preferences-tab-panel">
                <PreferencesSection
                  title={t('preferences:layoutPresetLabel')}
                  description={t('preferences:layoutPresetDescription')}
                  delay={0}
                >
                  <LayoutPresetPreviewGrid
                    value={layoutPreset}
                    theme={theme}
                    onChange={setLayoutPreset}
                  />
                </PreferencesSection>
              </div>
            ),
          },
          {
            key: 'notifications',
            label: t('preferences:notificationsTitle'),
            children: (
              <div className="preferences-tab-panel">
                <PreferencesSection
                  title={t('preferences:notificationsBadgeLabel')}
                  description={t('preferences:notificationsBadgeDescription')}
                  delay={0}
                >
                  <PreferenceSwitchRow
                    label={t('preferences:notificationsBadgeLabel')}
                    description={t('preferences:notificationsBadgeDescription')}
                    checked={notificationsBadge}
                    onChange={setNotificationsBadge}
                  />
                </PreferencesSection>
              </div>
            ),
          },
          {
            key: 'account',
            label: t('preferences:accountTitle'),
            children: (
              <div className="preferences-tab-panel">
                <PreferencesSection
                  title={t('preferences:accountTitle')}
                  description={t('preferences:accountDescription')}
                  delay={0}
                >
                  <AccountSummary user={user} />
                </PreferencesSection>
              </div>
            ),
          },
        ]}
      />
    </Drawer>
  );
}
