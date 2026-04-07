import type { ThemeName } from '@j-admin/contracts';
import { themeDefinitions, type ThemePreset } from './themes';

/**
 * 主题名到 Ant Design Token 预设的只读映射。
 */
export const themePresets: Record<ThemeName, ThemePreset> = Object.fromEntries(
  Object.entries(themeDefinitions).map(([themeName, definition]) => [
    themeName,
    definition.preset,
  ]),
) as Record<ThemeName, ThemePreset>;

/**
 * 将指定主题应用到目标元素。
 *
 * 会同时写入 `data-theme`、`color-scheme` 以及所有 CSS 自定义变量。
 *
 * @param themeName - 目标主题名称
 * @param target - 需要挂载主题变量的 DOM 元素，默认 `document.documentElement`
 * @returns 无返回值
 */
export function applyTheme(
  themeName: ThemeName,
  target: HTMLElement = document.documentElement,
) {
  const definition = themeDefinitions[themeName];

  target.dataset.theme = themeName;
  target.style.colorScheme = definition.colorScheme;

  for (const [variableName, variableValue] of Object.entries(
    definition.cssVariables,
  )) {
    target.style.setProperty(variableName, variableValue);
  }
}
