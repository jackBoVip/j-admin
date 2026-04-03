/**
 * @file Ant Design 主题预设、选项列表及应用到 DOM / ConfigProvider 的辅助函数。
 * @packageDocumentation
 */

import { theme as antdTheme, type ThemeConfig } from 'antd';

import { themeNames, type ThemeName } from '@j-admin/contracts';

const { defaultAlgorithm, darkAlgorithm, compactAlgorithm } = antdTheme;

/** 单个主题预设的展示标签与 Design Token 摘要。 */
interface ThemePreset {
  label: string;
  colorPrimary: string;
  colorBgLayout: string;
  colorBgContainer: string;
  colorText: string;
  colorTextSecondary: string;
  borderRadius: number;
  algorithms: ThemeConfig['algorithm'];
}

/** 按 {@link ThemeName} 索引的完整主题预设表。 */
export const themePresets: Record<ThemeName, ThemePreset> = {
  default: {
    label: 'Aurora',
    colorPrimary: '#1677ff',
    colorBgLayout: '#f5f7fb',
    colorBgContainer: '#ffffff',
    colorText: '#0f172a',
    colorTextSecondary: '#475569',
    borderRadius: 16,
    algorithms: [defaultAlgorithm],
  },
  dark: {
    label: 'Night Shift',
    colorPrimary: '#38bdf8',
    colorBgLayout: '#07111f',
    colorBgContainer: '#101826',
    colorText: '#e2e8f0',
    colorTextSecondary: '#94a3b8',
    borderRadius: 16,
    algorithms: [darkAlgorithm],
  },
  glass: {
    label: 'Glass Deck',
    colorPrimary: '#0ea5e9',
    colorBgLayout: '#dbeafe',
    colorBgContainer: 'rgba(255, 255, 255, 0.65)',
    colorText: '#082f49',
    colorTextSecondary: '#155e75',
    borderRadius: 20,
    algorithms: [defaultAlgorithm],
  },
  compact: {
    label: 'Compact Ops',
    colorPrimary: '#2563eb',
    colorBgLayout: '#eef2ff',
    colorBgContainer: '#ffffff',
    colorText: '#111827',
    colorTextSecondary: '#4b5563',
    borderRadius: 10,
    algorithms: [defaultAlgorithm, compactAlgorithm],
  },
};

/** 供选择器使用的 `{ value, label }` 选项列表。 */
export const themeOptions = themeNames.map((name) => ({
  value: name,
  label: themePresets[name].label,
}));

/**
 * 将当前主题名写入目标元素的 `data-theme`，便于 CSS 变量或样式作用域切换。
 * @param themeName - 主题键名
 * @param target - 目标 DOM 节点，默认 `document.documentElement`
 */
export function applyTheme(themeName: ThemeName, target: HTMLElement = document.documentElement) {
  target.dataset.theme = themeName;
}

/**
 * 根据主题名生成 Ant Design `ThemeConfig`，供 `ConfigProvider` 使用。
 * @param themeName - 主题键名
 * @returns Ant Design 主题配置对象
 */
export function getAntdTheme(themeName: ThemeName): ThemeConfig {
  const preset = themePresets[themeName];

  return {
    algorithm: preset.algorithms,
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
