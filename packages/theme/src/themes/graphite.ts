import { defineTheme } from './types';

/**
 * 石墨风深色主题。
 */
export const graphiteTheme = defineTheme({
  name: 'graphite',
  colorScheme: 'dark',
  algorithms: ['dark'],
  preset: {
    colorPrimary: '#8ea8ff',
    colorBgLayout: '#0f1319',
    colorBgContainer: '#171c24',
    colorText: '#e5e7eb',
    colorTextSecondary: '#9aa4b2',
    borderRadius: 18,
  },
  cssVariables: {
    '--color-primary': '#8ea8ff',
    '--layout-bg': '#0f1319',
    '--layout-glow-start': 'rgba(142, 168, 255, 0.16)',
    '--layout-glow-end': 'rgba(125, 211, 252, 0.12)',
    '--surface-bg': '#171c24',
    '--surface-muted': 'rgba(23, 28, 36, 0.82)',
    '--surface-border': 'rgba(148, 163, 184, 0.14)',
    '--text-primary': '#e5e7eb',
    '--text-secondary': '#9aa4b2',
    '--radius-lg': '20px',
    '--radius-md': '16px',
    '--shadow-soft': '0 32px 80px rgba(2, 6, 23, 0.52)',
  },
});
