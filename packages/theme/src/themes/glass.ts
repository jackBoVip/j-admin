import { defineTheme } from './types';

/**
 * 玻璃拟态浅色主题。
 */
export const glassTheme = defineTheme({
  name: 'glass',
  colorScheme: 'light',
  algorithms: ['default'],
  preset: {
    colorPrimary: '#0ea5e9',
    colorBgLayout: '#dbeafe',
    colorBgContainer: 'rgba(255, 255, 255, 0.65)',
    colorText: '#082f49',
    colorTextSecondary: '#155e75',
    borderRadius: 20,
  },
  cssVariables: {
    '--color-primary': '#0ea5e9',
    '--layout-bg': '#dbeafe',
    '--layout-glow-start': 'rgba(125, 211, 252, 0.3)',
    '--layout-glow-end': 'rgba(14, 165, 233, 0.2)',
    '--surface-bg': 'rgba(255, 255, 255, 0.66)',
    '--surface-muted': 'rgba(255, 255, 255, 0.48)',
    '--surface-border': 'rgba(255, 255, 255, 0.48)',
    '--text-primary': '#082f49',
    '--text-secondary': '#155e75',
    '--radius-lg': '24px',
    '--radius-md': '16px',
    '--shadow-soft': '0 30px 72px rgba(14, 165, 233, 0.18)',
  },
});
