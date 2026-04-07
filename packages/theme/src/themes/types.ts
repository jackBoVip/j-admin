import type { ThemeName } from '@j-admin/contracts';

/**
 * Ant Design 可用的算法名称。
 */
export type ThemeAlgorithmName = 'default' | 'dark' | 'compact';

/**
 * Ant Design 主题 Token 预设。
 */
export interface ThemePreset {
  colorPrimary: string;
  colorBgLayout: string;
  colorBgContainer: string;
  colorText: string;
  colorTextSecondary: string;
  borderRadius: number;
}

/**
 * 应用级主题 CSS 变量映射。
 */
export interface ThemeCssVariables {
  '--color-primary': string;
  '--layout-bg': string;
  '--layout-glow-start': string;
  '--layout-glow-end': string;
  '--surface-bg': string;
  '--surface-muted': string;
  '--surface-border': string;
  '--text-primary': string;
  '--text-secondary': string;
  '--radius-lg': string;
  '--radius-md': string;
  '--shadow-soft': string;
}

/**
 * 单个主题定义。
 */
export interface ThemeDefinition {
  name: ThemeName;
  colorScheme: 'light' | 'dark';
  algorithms: ThemeAlgorithmName[];
  preset: ThemePreset;
  cssVariables: ThemeCssVariables;
}

/**
 * 定义并返回一个完整主题对象。
 *
 * 该辅助函数用于在创建主题时保留严格类型推断。
 *
 * @param definition - 完整主题定义对象
 * @returns 原样返回传入的主题定义
 */
export function defineTheme(definition: ThemeDefinition) {
  return definition;
}
