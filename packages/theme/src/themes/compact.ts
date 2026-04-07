import { defineTheme } from './types';

/**
 * 紧凑布局浅色主题。
 */
export const compactTheme = defineTheme({
  name: 'compact',
  colorScheme: 'light',
  algorithms: ['default', 'compact'],
  preset: {
    colorPrimary: '#2563eb',
    colorBgLayout: '#eef2ff',
    colorBgContainer: '#ffffff',
    colorText: '#111827',
    colorTextSecondary: '#4b5563',
    borderRadius: 10,
  },
  cssVariables: {
    '--color-primary': '#2563eb',
    '--layout-bg': '#eef2ff',
    '--layout-glow-start': 'rgba(37, 99, 235, 0.16)',
    '--layout-glow-end': 'rgba(99, 102, 241, 0.12)',
    '--surface-bg': '#ffffff',
    '--surface-muted': 'rgba(255, 255, 255, 0.9)',
    '--surface-border': 'rgba(79, 70, 229, 0.12)',
    '--text-primary': '#111827',
    '--text-secondary': '#4b5563',
    '--radius-lg': '14px',
    '--radius-md': '10px',
    '--shadow-soft': '0 24px 64px rgba(15, 23, 42, 0.12)',
  },
});
