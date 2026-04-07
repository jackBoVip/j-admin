import { defineTheme } from './types';

/**
 * 默认深色主题。
 */
export const darkTheme = defineTheme({
  name: 'dark',
  colorScheme: 'dark',
  algorithms: ['dark'],
  preset: {
    colorPrimary: '#38bdf8',
    colorBgLayout: '#07111f',
    colorBgContainer: '#101826',
    colorText: '#e2e8f0',
    colorTextSecondary: '#94a3b8',
    borderRadius: 16,
  },
  cssVariables: {
    '--color-primary': '#38bdf8',
    '--layout-bg': '#07111f',
    '--layout-glow-start': 'rgba(56, 189, 248, 0.16)',
    '--layout-glow-end': 'rgba(59, 130, 246, 0.12)',
    '--surface-bg': '#101826',
    '--surface-muted': 'rgba(16, 24, 38, 0.8)',
    '--surface-border': 'rgba(148, 163, 184, 0.16)',
    '--text-primary': '#e2e8f0',
    '--text-secondary': '#94a3b8',
    '--radius-lg': '20px',
    '--radius-md': '16px',
    '--shadow-soft': '0 28px 72px rgba(2, 6, 23, 0.55)',
  },
});
