import { defineTheme } from './types';

/**
 * 默认浅色主题。
 */
export const defaultTheme = defineTheme({
  name: 'default',
  colorScheme: 'light',
  algorithms: ['default'],
  preset: {
    colorPrimary: '#1677ff',
    colorBgLayout: '#f5f7fb',
    colorBgContainer: '#ffffff',
    colorText: '#0f172a',
    colorTextSecondary: '#475569',
    borderRadius: 16,
  },
  cssVariables: {
    '--color-primary': '#1677ff',
    '--layout-bg': '#f5f7fb',
    '--layout-glow-start': 'rgba(59, 130, 246, 0.18)',
    '--layout-glow-end': 'rgba(14, 165, 233, 0.14)',
    '--surface-bg': '#ffffff',
    '--surface-muted': 'rgba(255, 255, 255, 0.72)',
    '--surface-border': 'rgba(15, 23, 42, 0.08)',
    '--text-primary': '#0f172a',
    '--text-secondary': '#475569',
    '--radius-lg': '20px',
    '--radius-md': '16px',
    '--shadow-soft': '0 24px 64px rgba(15, 23, 42, 0.12)',
  },
});
