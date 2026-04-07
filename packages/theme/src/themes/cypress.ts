import { defineTheme } from './types';

/**
 * 柏木绿浅色主题。
 */
export const cypressTheme = defineTheme({
  name: 'cypress',
  colorScheme: 'light',
  algorithms: ['default'],
  preset: {
    colorPrimary: '#0f766e',
    colorBgLayout: '#edf6f1',
    colorBgContainer: '#ffffff',
    colorText: '#10261d',
    colorTextSecondary: '#557065',
    borderRadius: 22,
  },
  cssVariables: {
    '--color-primary': '#0f766e',
    '--layout-bg': '#edf6f1',
    '--layout-glow-start': 'rgba(15, 118, 110, 0.16)',
    '--layout-glow-end': 'rgba(45, 212, 191, 0.12)',
    '--surface-bg': '#ffffff',
    '--surface-muted': 'rgba(255, 255, 255, 0.88)',
    '--surface-border': 'rgba(15, 118, 110, 0.12)',
    '--text-primary': '#10261d',
    '--text-secondary': '#557065',
    '--radius-lg': '24px',
    '--radius-md': '18px',
    '--shadow-soft': '0 28px 72px rgba(15, 118, 110, 0.12)',
  },
});
