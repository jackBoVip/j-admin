/**
 * 主题包公共导出：Ant Design 配置、主题应用方法与主题定义。
 */
export type { ThemeName } from '@j-admin/contracts';
/** 获取指定主题的 Ant Design `ThemeConfig`。 */
export { getAntdTheme } from './antd';
/** 主题预设与主题应用方法。 */
export { applyTheme, themePresets } from './presets';
/** 所有内置主题定义。 */
export { themeDefinitions } from './themes';
