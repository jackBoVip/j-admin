import { themeNames, type ThemeName } from '@j-admin/contracts';

interface ThemePreset {
  label: string;
  colorPrimary: string;
  colorBgLayout: string;
  colorBgContainer: string;
  colorText: string;
  colorTextSecondary: string;
  borderRadius: number;
}

export const themePresets: Record<ThemeName, ThemePreset> = {
  default: {
    label: 'Aurora',
    colorPrimary: '#1677ff',
    colorBgLayout: '#f5f7fb',
    colorBgContainer: '#ffffff',
    colorText: '#0f172a',
    colorTextSecondary: '#475569',
    borderRadius: 16,
  },
  dark: {
    label: 'Night Shift',
    colorPrimary: '#38bdf8',
    colorBgLayout: '#07111f',
    colorBgContainer: '#101826',
    colorText: '#e2e8f0',
    colorTextSecondary: '#94a3b8',
    borderRadius: 16,
  },
  glass: {
    label: 'Glass Deck',
    colorPrimary: '#0ea5e9',
    colorBgLayout: '#dbeafe',
    colorBgContainer: 'rgba(255, 255, 255, 0.65)',
    colorText: '#082f49',
    colorTextSecondary: '#155e75',
    borderRadius: 20,
  },
  compact: {
    label: 'Compact Ops',
    colorPrimary: '#2563eb',
    colorBgLayout: '#eef2ff',
    colorBgContainer: '#ffffff',
    colorText: '#111827',
    colorTextSecondary: '#4b5563',
    borderRadius: 10,
  },
};

export const themeOptions = themeNames.map((name) => ({
  value: name,
  label: themePresets[name].label,
}));

export function applyTheme(
  themeName: ThemeName,
  target: HTMLElement = document.documentElement,
) {
  target.dataset.theme = themeName;
}
