/**
 * @file 主题提供器组件。根据主题名称加载 antd 主题配置并包裹子应用。
 */
import { type PropsWithChildren, useEffect, useMemo, useState } from 'react';

import type { ThemeName } from '@j-admin/contracts';

type ConfigProviderComponent = typeof import('antd').ConfigProvider;
type ThemeConfig = import('antd').ThemeConfig;
type ThemeConfigFactory = typeof import('@j-admin/theme/antd').getAntdTheme;

/** 主题提供器属性。 */
interface ThemeProviderProps extends PropsWithChildren {
  /** 需要应用的主题名称。 */
  theme: ThemeName;
}

/**
 * 主题提供器。
 * @param theme - 当前主题名称。
 * @param children - 被主题配置包裹的内容。
 * @returns 渲染后的主题包裹 UI。
 */
export function ThemeProvider({ theme, children }: ThemeProviderProps) {
  const [ConfigProvider, setConfigProvider] =
    useState<ConfigProviderComponent>();
  const [getThemeConfig, setGetThemeConfig] = useState<ThemeConfigFactory>();

  useEffect(() => {
    let active = true;

    void Promise.all([
      import('antd/es/config-provider'),
      import('@j-admin/theme/antd'),
    ]).then(([antd, themeModule]) => {
      if (!active) {
        return;
      }

      setConfigProvider(() => antd.default);
      setGetThemeConfig(() => themeModule.getAntdTheme);
    });

    return () => {
      active = false;
    };
  }, []);

  const themeConfig = useMemo<ThemeConfig | undefined>(
    () => (getThemeConfig ? getThemeConfig(theme) : undefined),
    [getThemeConfig, theme],
  );

  if (!ConfigProvider || !themeConfig) {
    return children;
  }

  return <ConfigProvider theme={themeConfig}>{children}</ConfigProvider>;
}
