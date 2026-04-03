import { theme as antdTheme, type ThemeConfig } from 'antd';

import type { ThemeName } from '@j-admin/contracts';

import { themePresets } from './presets';

const { defaultAlgorithm, darkAlgorithm, compactAlgorithm } = antdTheme;

const themeAlgorithms: Record<ThemeName, ThemeConfig['algorithm']> = {
  default: [defaultAlgorithm],
  dark: [darkAlgorithm],
  glass: [defaultAlgorithm],
  compact: [defaultAlgorithm, compactAlgorithm],
};

export function getAntdTheme(themeName: ThemeName): ThemeConfig {
  const preset = themePresets[themeName];

  return {
    algorithm: themeAlgorithms[themeName],
    token: {
      colorPrimary: preset.colorPrimary,
      colorBgLayout: preset.colorBgLayout,
      colorBgContainer: preset.colorBgContainer,
      colorText: preset.colorText,
      colorTextSecondary: preset.colorTextSecondary,
      borderRadius: preset.borderRadius,
      fontFamily: `'IBM Plex Sans', 'PingFang SC', 'Microsoft YaHei', sans-serif`,
    },
  };
}
