import { type PropsWithChildren, useEffect, useMemo, useState } from 'react';

import type { ThemeName } from '@j-admin/contracts';

type ConfigProviderComponent = typeof import('antd').ConfigProvider;
type ThemeConfig = import('antd').ThemeConfig;
type ThemeConfigFactory = typeof import('@j-admin/theme/antd').getAntdTheme;

interface ThemeProviderProps extends PropsWithChildren {
  theme: ThemeName;
}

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
