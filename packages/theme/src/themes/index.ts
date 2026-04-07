import type { ThemeName } from '@j-admin/contracts';

import { compactTheme } from './compact';
import { cypressTheme } from './cypress';
import { darkTheme } from './dark';
import { defaultTheme } from './default';
import { emberTheme } from './ember';
import { glassTheme } from './glass';
import { graphiteTheme } from './graphite';
import { linenTheme } from './linen';
import type { ThemeDefinition } from './types';

/**
 * 所有主题定义集合，键为主题名。
 */
export const themeDefinitions: Record<ThemeName, ThemeDefinition> = {
  default: defaultTheme,
  dark: darkTheme,
  glass: glassTheme,
  compact: compactTheme,
  graphite: graphiteTheme,
  linen: linenTheme,
  cypress: cypressTheme,
  ember: emberTheme,
};

/**
 * 主题核心类型导出。
 */
export type { ThemeCssVariables, ThemeDefinition, ThemePreset } from './types';
