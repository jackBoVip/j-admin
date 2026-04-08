/**
 * @file 布局预设注册表。定义不同布局模式的渲染配置。
 */
import type { LayoutPreset } from '@j-admin/contracts';

/**
 * 布局预设配置定义。
 */
export interface LayoutPresetDefinition {
  key: LayoutPreset;
  headerMode: 'top' | 'none';
  menuPlacement: 'header' | 'sider';
  tabsPlacement: 'header-bottom' | 'content-top' | 'context-sider';
  siderMode:
    | 'none'
    | 'standard'
    | 'context'
    | 'collapsible'
    | 'responsive'
    | 'fixed';
  footer: boolean;
  stickyHeader: boolean;
  stickySider: boolean;
  responsive: boolean;
  customTrigger: boolean;
  siderUtilities: boolean;
}

/**
 * 布局预设注册表：`LayoutPreset` -> `LayoutPresetDefinition`。
 */
export const layoutPresetRegistry: Record<
  LayoutPreset,
  LayoutPresetDefinition
> = {
  'header-content-footer': {
    key: 'header-content-footer',
    headerMode: 'top',
    menuPlacement: 'header',
    tabsPlacement: 'header-bottom',
    siderMode: 'none',
    footer: true,
    stickyHeader: false,
    stickySider: false,
    responsive: false,
    customTrigger: false,
    siderUtilities: false,
  },
  'header-sider': {
    key: 'header-sider',
    headerMode: 'top',
    menuPlacement: 'sider',
    tabsPlacement: 'header-bottom',
    siderMode: 'standard',
    footer: false,
    stickyHeader: false,
    stickySider: false,
    responsive: false,
    customTrigger: false,
    siderUtilities: false,
  },
  'header-sider-2': {
    key: 'header-sider-2',
    headerMode: 'top',
    menuPlacement: 'header',
    tabsPlacement: 'context-sider',
    siderMode: 'context',
    footer: false,
    stickyHeader: false,
    stickySider: false,
    responsive: false,
    customTrigger: false,
    siderUtilities: false,
  },
  sider: {
    key: 'sider',
    headerMode: 'none',
    menuPlacement: 'sider',
    tabsPlacement: 'content-top',
    siderMode: 'standard',
    footer: false,
    stickyHeader: false,
    stickySider: false,
    responsive: false,
    customTrigger: false,
    siderUtilities: true,
  },
  'custom-trigger': {
    key: 'custom-trigger',
    headerMode: 'top',
    menuPlacement: 'sider',
    tabsPlacement: 'header-bottom',
    siderMode: 'collapsible',
    footer: false,
    stickyHeader: false,
    stickySider: false,
    responsive: false,
    customTrigger: true,
    siderUtilities: false,
  },
  responsive: {
    key: 'responsive',
    headerMode: 'top',
    menuPlacement: 'sider',
    tabsPlacement: 'header-bottom',
    siderMode: 'responsive',
    footer: false,
    stickyHeader: false,
    stickySider: false,
    responsive: true,
    customTrigger: false,
    siderUtilities: false,
  },
  'fixed-header': {
    key: 'fixed-header',
    headerMode: 'top',
    menuPlacement: 'sider',
    tabsPlacement: 'header-bottom',
    siderMode: 'standard',
    footer: false,
    stickyHeader: true,
    stickySider: false,
    responsive: false,
    customTrigger: false,
    siderUtilities: false,
  },
  'fixed-sider': {
    key: 'fixed-sider',
    headerMode: 'top',
    menuPlacement: 'sider',
    tabsPlacement: 'header-bottom',
    siderMode: 'fixed',
    footer: false,
    stickyHeader: false,
    stickySider: true,
    responsive: false,
    customTrigger: false,
    siderUtilities: false,
  },
};
