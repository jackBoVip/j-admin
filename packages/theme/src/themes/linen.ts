import { defineTheme } from './types';

/**
 * 亚麻风浅色主题。
 */
export const linenTheme = defineTheme({
  name: 'linen',
  colorScheme: 'light',
  algorithms: ['default'],
  preset: {
    colorPrimary: '#b7793c',
    colorBgLayout: '#f5efe6',
    colorBgContainer: '#fffaf3',
    colorText: '#2a2116',
    colorTextSecondary: '#7d6b57',
    borderRadius: 18,
  },
  cssVariables: {
    '--color-primary': '#b7793c',
    '--layout-bg': '#f5efe6',
    '--layout-glow-start': 'rgba(183, 121, 60, 0.16)',
    '--layout-glow-end': 'rgba(214, 158, 46, 0.12)',
    '--surface-bg': '#fffaf3',
    '--surface-muted': 'rgba(255, 250, 243, 0.84)',
    '--surface-border': 'rgba(120, 91, 58, 0.12)',
    '--text-primary': '#2a2116',
    '--text-secondary': '#7d6b57',
    '--radius-lg': '22px',
    '--radius-md': '18px',
    '--shadow-soft': '0 24px 60px rgba(120, 91, 58, 0.12)',
  },
});
