import { theme as antdTheme, type ThemeConfig } from 'antd';

import type { ThemeName } from '@j-admin/contracts';
import { themeDefinitions } from './themes';

/** 从 Ant Design 主题模块解构出的内置算法实现。 */
const { defaultAlgorithm, darkAlgorithm, compactAlgorithm } = antdTheme;

/** 主题算法名到 Ant Design 算法函数的映射。 */
const antdAlgorithms = {
  default: defaultAlgorithm,
  dark: darkAlgorithm,
  compact: compactAlgorithm,
} as const;

/** 每个主题对应的算法链配置（支持单算法或多算法组合）。 */
const themeAlgorithms: Record<ThemeName, ThemeConfig['algorithm']> = {
  default: themeDefinitions.default.algorithms.map(
    (algorithmName) => antdAlgorithms[algorithmName],
  ),
  dark: themeDefinitions.dark.algorithms.map(
    (algorithmName) => antdAlgorithms[algorithmName],
  ),
  glass: themeDefinitions.glass.algorithms.map(
    (algorithmName) => antdAlgorithms[algorithmName],
  ),
  compact: themeDefinitions.compact.algorithms.map(
    (algorithmName) => antdAlgorithms[algorithmName],
  ),
  graphite: themeDefinitions.graphite.algorithms.map(
    (algorithmName) => antdAlgorithms[algorithmName],
  ),
  linen: themeDefinitions.linen.algorithms.map(
    (algorithmName) => antdAlgorithms[algorithmName],
  ),
  cypress: themeDefinitions.cypress.algorithms.map(
    (algorithmName) => antdAlgorithms[algorithmName],
  ),
  ember: themeDefinitions.ember.algorithms.map(
    (algorithmName) => antdAlgorithms[algorithmName],
  ),
};

/**
 * 获取指定主题对应的 Ant Design `ThemeConfig`。
 *
 * @param themeName 主题名称
 * @returns 可直接传给 `ConfigProvider` 的主题配置
 */
export function getAntdTheme(themeName: ThemeName): ThemeConfig {
  const preset = themeDefinitions[themeName].preset;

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
