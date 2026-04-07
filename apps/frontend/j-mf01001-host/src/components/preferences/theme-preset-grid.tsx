import type { CSSProperties } from 'react';

import { CheckCircleFilled } from '@ant-design/icons';
import { Typography } from 'antd';
import { useTranslation } from 'react-i18next';

import { themeNames, type ThemeName } from '@j-admin/contracts';
import { themePresets } from '@j-admin/theme';

interface ThemePresetGridProps {
  value: ThemeName;
  onChange: (theme: ThemeName) => void;
}

export function ThemePresetGrid({ value, onChange }: ThemePresetGridProps) {
  const { t } = useTranslation(['preferences']);

  return (
    <div className="preferences-theme-grid">
      {themeNames.map((themeName) => {
        const preset = themePresets[themeName];
        const cardStyle = {
          '--theme-card-primary': preset.colorPrimary,
          '--theme-card-bg': preset.colorBgLayout,
          '--theme-card-container': preset.colorBgContainer,
        } as CSSProperties;

        return (
          <button
            key={themeName}
            type="button"
            className={`preferences-theme-card${
              value === themeName ? ' preferences-theme-card-active' : ''
            }`}
            style={cardStyle}
            onClick={() => {
              onChange(themeName);
            }}
          >
            <div className="preferences-theme-preview">
              <div className="preferences-theme-hero" />
              <div className="preferences-theme-swatches">
                <span
                  className="preferences-theme-swatch"
                  style={{ background: preset.colorPrimary }}
                />
                <span
                  className="preferences-theme-swatch"
                  style={{ background: preset.colorBgLayout }}
                />
                <span
                  className="preferences-theme-swatch"
                  style={{ background: preset.colorBgContainer }}
                />
              </div>
            </div>
            <div className="preferences-theme-meta">
              <div className="preferences-theme-heading">
                <Typography.Text strong className="preferences-label">
                  {t(`preferences:themes.${themeName}.label`)}
                </Typography.Text>
                {value === themeName ? (
                  <CheckCircleFilled
                    className="preferences-theme-check"
                    style={{ color: preset.colorPrimary }}
                  />
                ) : null}
              </div>
              <Typography.Text
                type="secondary"
                className="preferences-description"
              >
                {t(`preferences:themes.${themeName}.description`)}
              </Typography.Text>
            </div>
          </button>
        );
      })}
    </div>
  );
}
