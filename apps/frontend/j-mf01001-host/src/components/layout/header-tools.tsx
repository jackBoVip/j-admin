/**
 * @file 页头工具栏组件。提供搜索、偏好设置、全屏与通知入口。
 */
import {
  BellOutlined,
  FullscreenOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { Badge, Button, Space } from 'antd';
import { useTranslation } from 'react-i18next';

import { useShellStore as useStore } from '@j-admin/store';

import { HeaderSearch } from './header-search';

/** 页头工具栏属性。 */
interface HeaderToolsProps {
  /** 打开偏好设置抽屉的回调。 */
  onOpenPreferences: () => void;
  /** 自定义 className（可选）。 */
  className?: string;
}

/**
 * 页头工具栏。
 * @param onOpenPreferences - 打开偏好设置抽屉回调。
 * @param className - 额外的 className（可选）。
 * @returns 渲染后的页头工具栏 UI。
 */
export function HeaderTools({
  onOpenPreferences,
  className,
}: HeaderToolsProps) {
  const { t } = useTranslation(['common', 'preferences']);
  const notificationsBadge = useStore((state) => state.notificationsBadge);

  function handleFullscreen() {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
      return;
    }

    void document.documentElement.requestFullscreen?.();
  }

  return (
    <Space
      size={4}
      className={`layout-header-tools${className ? ` ${className}` : ''}`}
    >
      <HeaderSearch />
      <Button
        type="text"
        shape="circle"
        className="layout-icon-button"
        icon={<SettingOutlined />}
        aria-label={t('preferences:title')}
        onClick={onOpenPreferences}
      />
      <Button
        type="text"
        shape="circle"
        className="layout-icon-button"
        icon={<FullscreenOutlined />}
        aria-label={t('common:fullscreen')}
        onClick={handleFullscreen}
      />
      <Badge dot={notificationsBadge} className="layout-icon-badge">
        <Button
          type="text"
          shape="circle"
          className="layout-icon-button"
          icon={<BellOutlined />}
          aria-label={t('common:notifications')}
        />
      </Badge>
    </Space>
  );
}
