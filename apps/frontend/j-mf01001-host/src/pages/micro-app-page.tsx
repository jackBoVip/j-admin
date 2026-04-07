import { Button, Card } from 'antd';

import type {
  AppManifest,
  ShellBridgeSnapshot as BridgeSnapshot,
} from '@j-admin/contracts';
import { type MicroAppMessage, MicroAppContainer } from '@j-admin/micro-core';

interface MicroAppPageProps {
  manifest: AppManifest;
  hostData: BridgeSnapshot;
  reloadVersion: number;
  onMessageChange: (message: MicroAppMessage | undefined) => void;
}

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
