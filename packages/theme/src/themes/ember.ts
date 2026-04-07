import { defineTheme } from './types';

/**
 * 余烬风深色主题。
 */
export const emberTheme = defineTheme({
  name: 'ember',
  colorScheme: 'dark',
  algorithms: ['dark'],
  preset: {
    colorPrimary: '#d97706',
    colorBgLayout: '#1a0f0d',
    colorBgContainer: '#241715',
    colorText: '#f7ede2',
    colorTextSecondary: '#c7a98f',
    borderRadius: 18,
  },
  cssVariables: {
    '--color-primary': '#d97706',
    '--layout-bg': '#1a0f0d',
    '--layout-glow-start': 'rgba(217, 119, 6, 0.18)',
    '--layout-glow-end': 'rgba(251, 191, 36, 0.12)',
    '--surface-bg': '#241715',
    '--surface-muted': 'rgba(36, 23, 21, 0.82)',
    '--surface-border': 'rgba(217, 119, 6, 0.16)',
    '--text-primary': '#f7ede2',
    '--text-secondary': '#c7a98f',
    '--radius-lg': '20px',
    '--radius-md': '16px',
    '--shadow-soft': '0 30px 80px rgba(12, 10, 9, 0.5)',
  },
});
