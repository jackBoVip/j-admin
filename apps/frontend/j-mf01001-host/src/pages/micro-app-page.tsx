/**
 * @file 微应用宿主页面组件。用于渲染子应用并展示宿主侧消息交互。
 */
import { Button, Card } from 'antd';

import type {
  AppManifest,
  ShellBridgeSnapshot as BridgeSnapshot,
} from '@j-admin/contracts';
import { type MicroAppMessage, MicroAppContainer } from '@j-admin/micro-core';

/** 微应用宿主页属性。 */
interface MicroAppPageProps {
  /** 子应用清单。 */
  manifest: AppManifest;
  /** 宿主侧桥接快照数据，用于子应用初始化。 */
  hostData: BridgeSnapshot;
  /** 触发子应用重新装载的版本号。 */
  reloadVersion: number;
  /** 子应用消息变更回调。 */
  onMessageChange: (message: MicroAppMessage | undefined) => void;
}

/**
 * 微应用宿主页面。
 * @param manifest - 子应用清单，用于渲染与初始化。
 * @param hostData - 宿主侧桥接数据（用于与子应用通信）。
 * @param reloadVersion - 触发子应用重新渲染/装载的版本号。
 * @param onMessageChange - 子应用消息变更回调。
 * @returns 渲染结果。
 */
export function MicroAppPage({
  manifest,
  hostData,
  reloadVersion,
  onMessageChange,
}: MicroAppPageProps) {
  return (
    <Card className="micro-app-host">
      <MicroAppContainer
        key={`${manifest.name}:${reloadVersion}`}
        manifest={manifest}
        data={hostData}
        onDataChange={onMessageChange}
        fallback={
          <Button type="default" href={manifest.entry} target="_blank">
            Open child app directly
          </Button>
        }
      />
    </Card>
  );
}
