/**
 * @file 布局预设预览网格组件。展示不同布局预设的缩略图并支持选择。
 */
import type { CSSProperties } from 'react';

import { CheckCircleFilled } from '@ant-design/icons';
import { Typography } from 'antd';
import { useTranslation } from 'react-i18next';

import {
  layoutPresetNames,
  type LayoutPreset,
  type ThemeName,
} from '@j-admin/contracts';
import { themePresets } from '@j-admin/theme';

import { layoutPresetRegistry } from '@/components/layout/layout-presets';

/** 布局预设预览网格属性。 */
interface LayoutPresetPreviewGridProps {
  /** 当前选择的布局预设。 */
  value: LayoutPreset;
  /** 用于渲染预览颜色的主题名称。 */
  theme: ThemeName;
  /** 选择布局预设后的回调。 */
  onChange: (layoutPreset: LayoutPreset) => void;
}

function PreviewHeader({ withTrigger = false }: { withTrigger?: boolean }) {
  return (
    <div className="preferences-layout-preview-header">
      <div className="preferences-layout-preview-header-start">
        {withTrigger ? (
          <span className="preferences-layout-preview-trigger" />
        ) : null}
        <span className="preferences-layout-preview-brand" />
      </div>
      <span className="preferences-layout-preview-tools" />
    </div>
  );
}

function PreviewTopMenu() {
  return (
    <div className="preferences-layout-preview-top-menu">
      <span className="preferences-layout-preview-menu-pill preferences-layout-preview-menu-pill-active" />
      <span className="preferences-layout-preview-menu-pill" />
      <span className="preferences-layout-preview-menu-pill" />
    </div>
  );
}

function PreviewSidebar({
  utilities = false,
  collapsed = false,
}: {
  utilities?: boolean;
  collapsed?: boolean;
}) {
  return (
    <div
      className={`preferences-layout-preview-sidebar${
        collapsed ? ' preferences-layout-preview-sidebar-collapsed' : ''
      }`}
    >
      <span className="preferences-layout-preview-sidebar-brand" />
      <span className="preferences-layout-preview-sidebar-item preferences-layout-preview-sidebar-item-active" />
      <span className="preferences-layout-preview-sidebar-item" />
      <span className="preferences-layout-preview-sidebar-item" />
      {utilities ? (
        <span className="preferences-layout-preview-sidebar-utilities" />
      ) : null}
    </div>
  );
}

function PreviewContextTabs() {
  return (
    <div className="preferences-layout-preview-context">
      <span className="preferences-layout-preview-context-tab preferences-layout-preview-context-tab-active" />
      <span className="preferences-layout-preview-context-tab" />
      <span className="preferences-layout-preview-context-tab" />
    </div>
  );
}

function PreviewTabs({ wide = false }: { wide?: boolean }) {
  return (
    <div
      className={`preferences-layout-preview-tabs${
        wide ? ' preferences-layout-preview-tabs-wide' : ''
      }`}
    >
      <span className="preferences-layout-preview-tab preferences-layout-preview-tab-active" />
      <span className="preferences-layout-preview-tab" />
      <span className="preferences-layout-preview-tab" />
    </div>
  );
}

function PreviewContent({
  dense = false,
  hero = true,
}: {
  dense?: boolean;
  hero?: boolean;
}) {
  return (
    <div
      className={`preferences-layout-thumbnail-grid${
        dense ? ' preferences-layout-thumbnail-grid-dense' : ''
      }`}
    >
      {hero ? (
        <span className="preferences-layout-panel preferences-layout-panel-hero" />
      ) : null}
      <span className="preferences-layout-panel preferences-layout-panel-wide" />
      <span className="preferences-layout-panel" />
      <span className="preferences-layout-panel" />
    </div>
  );
}

function PreviewFooter() {
  return <div className="preferences-layout-preview-footer" />;
}

function LayoutPresetThumbnail({
  layoutPreset,
}: {
  layoutPreset: LayoutPreset;
}) {
  const config = layoutPresetRegistry[layoutPreset];

  const markers = (
    <>
      {config.customTrigger || config.responsive ? (
        <span className="preferences-layout-marker preferences-layout-marker-trigger" />
      ) : null}
      {config.stickyHeader ? (
        <span className="preferences-layout-marker preferences-layout-marker-header" />
      ) : null}
      {config.stickySider ? (
        <span className="preferences-layout-marker preferences-layout-marker-sider" />
      ) : null}
    </>
  );

  if (layoutPreset === 'header-content-footer') {
    return (
      <div
        className="preferences-layout-thumbnail"
        data-layout-preset={layoutPreset}
      >
        <div className="preferences-layout-preview-shell preferences-layout-preview-shell-no-sidebar">
          <div className="preferences-layout-preview-main">
            <PreviewHeader />
            <PreviewTopMenu />
            <PreviewTabs wide />
            <div className="preferences-layout-preview-main-body preferences-layout-preview-main-body-no-context">
              <div className="preferences-layout-thumbnail-main">
                <PreviewContent />
              </div>
            </div>
            <PreviewFooter />
          </div>
        </div>
        {markers}
      </div>
    );
  }

  if (layoutPreset === 'header-sider') {
    return (
      <div
        className="preferences-layout-thumbnail"
        data-layout-preset={layoutPreset}
      >
        <div className="preferences-layout-preview-shell">
          <PreviewSidebar />
          <div className="preferences-layout-preview-main">
            <PreviewHeader />
            <PreviewTabs />
            <div className="preferences-layout-preview-main-body preferences-layout-preview-main-body-no-context">
              <div className="preferences-layout-thumbnail-main">
                <PreviewContent />
              </div>
            </div>
          </div>
        </div>
        {markers}
      </div>
    );
  }

  if (layoutPreset === 'header-sider-2') {
    return (
      <div
        className="preferences-layout-thumbnail"
        data-layout-preset={layoutPreset}
      >
        <div className="preferences-layout-preview-shell preferences-layout-preview-shell-no-sidebar">
          <div className="preferences-layout-preview-main">
            <PreviewHeader />
            <PreviewTopMenu />
            <div className="preferences-layout-preview-main-body">
              <PreviewContextTabs />
              <div className="preferences-layout-thumbnail-main">
                <PreviewContent hero={false} dense />
              </div>
            </div>
          </div>
        </div>
        {markers}
      </div>
    );
  }

  if (layoutPreset === 'sider') {
    return (
      <div
        className="preferences-layout-thumbnail"
        data-layout-preset={layoutPreset}
      >
        <div className="preferences-layout-preview-shell">
          <PreviewSidebar utilities />
          <div className="preferences-layout-preview-main preferences-layout-preview-main-sider-only">
            <PreviewTabs />
            <div className="preferences-layout-preview-main-body preferences-layout-preview-main-body-no-context">
              <div className="preferences-layout-thumbnail-main">
                <PreviewContent />
              </div>
            </div>
          </div>
        </div>
        {markers}
      </div>
    );
  }

  if (layoutPreset === 'custom-trigger') {
    return (
      <div
        className="preferences-layout-thumbnail"
        data-layout-preset={layoutPreset}
      >
        <div className="preferences-layout-preview-shell">
          <PreviewSidebar collapsed />
          <div className="preferences-layout-preview-main">
            <PreviewHeader withTrigger />
            <PreviewTabs />
            <div className="preferences-layout-preview-main-body preferences-layout-preview-main-body-no-context">
              <div className="preferences-layout-thumbnail-main">
                <PreviewContent />
              </div>
            </div>
          </div>
        </div>
        {markers}
      </div>
    );
  }

  if (layoutPreset === 'responsive') {
    return (
      <div
        className="preferences-layout-thumbnail"
        data-layout-preset={layoutPreset}
      >
        <div className="preferences-layout-preview-shell">
          <PreviewSidebar collapsed />
          <div className="preferences-layout-preview-main">
            <PreviewHeader withTrigger />
            <PreviewTabs />
            <div className="preferences-layout-preview-main-body preferences-layout-preview-main-body-no-context">
              <div className="preferences-layout-thumbnail-main">
                <PreviewContent dense />
              </div>
            </div>
          </div>
        </div>
        {markers}
      </div>
    );
  }

  if (layoutPreset === 'fixed-header') {
    return (
      <div
        className="preferences-layout-thumbnail"
        data-layout-preset={layoutPreset}
      >
        <div className="preferences-layout-preview-shell">
          <PreviewSidebar />
          <div className="preferences-layout-preview-main">
            <PreviewHeader />
            <PreviewTabs />
            <div className="preferences-layout-preview-main-body preferences-layout-preview-main-body-no-context">
              <div className="preferences-layout-thumbnail-main">
                <PreviewContent />
              </div>
            </div>
          </div>
        </div>
        {markers}
      </div>
    );
  }

  return (
    <div
      className="preferences-layout-thumbnail"
      data-layout-preset={layoutPreset}
    >
      <div className="preferences-layout-preview-shell">
        <PreviewSidebar />
        <div className="preferences-layout-preview-main">
          <PreviewHeader />
          <PreviewTabs />
          <div className="preferences-layout-preview-main-body preferences-layout-preview-main-body-no-context">
            <div className="preferences-layout-thumbnail-main">
              <PreviewContent />
            </div>
          </div>
        </div>
      </div>
      {markers}
    </div>
  );
}

/**
 * 布局预设预览网格。
 * @param value - 当前选择的布局预设。
 * @param theme - 当前主题名称，用于计算预览配色。
 * @param onChange - 点击某个预设时触发的回调。
 * @returns 渲染后的布局预设选择网格 UI。
 */
export function LayoutPresetPreviewGrid({
  value,
  theme,
  onChange,
}: LayoutPresetPreviewGridProps) {
  const { t } = useTranslation(['preferences']);
  const preset = themePresets[theme];
  const previewStyle = {
    '--layout-preview-primary': preset.colorPrimary,
    '--layout-preview-layout': preset.colorBgLayout,
    '--layout-preview-surface': preset.colorBgContainer,
  } as CSSProperties;

  return (
    <div className="preferences-layout-grid">
      {layoutPresetNames.map((layoutPreset) => (
        <button
          key={layoutPreset}
          type="button"
          className={`preferences-layout-card${
            value === layoutPreset ? ' preferences-layout-card-active' : ''
          }`}
          style={previewStyle}
          aria-pressed={value === layoutPreset}
          aria-label={`${t('preferences:layoutPresetLabel')}: ${t(
            `preferences:layoutPresets.${layoutPreset}.label`,
          )}`}
          onClick={() => {
            onChange(layoutPreset);
          }}
        >
          <LayoutPresetThumbnail layoutPreset={layoutPreset} />
          <div className="preferences-layout-meta">
            <div className="preferences-layout-heading">
              <Typography.Text strong className="preferences-label">
                {t(`preferences:layoutPresets.${layoutPreset}.label`)}
              </Typography.Text>
              {value === layoutPreset ? (
                <CheckCircleFilled
                  className="preferences-layout-check"
                  style={{ color: preset.colorPrimary }}
                />
              ) : null}
            </div>
            <Typography.Text
              type="secondary"
              className="preferences-description"
            >
              {t(`preferences:layoutPresets.${layoutPreset}.description`)}
            </Typography.Text>
          </div>
        </button>
      ))}
    </div>
  );
}
