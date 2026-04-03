import { Tabs } from 'antd';

import type { TabItem } from '@j-admin/contracts';

interface TabsBarProps {
  activeKey: string | undefined;
  tabs: TabItem[];
  onChange: (key: string) => void;
  onRemove: (key: string) => void;
}

export function TabsBar({ activeKey, tabs, onChange, onRemove }: TabsBarProps) {
  return (
    <Tabs
      className="layout-tabs"
      activeKey={activeKey}
      items={tabs.map((tab) => ({
        key: tab.key,
        label: tab.title,
        closable: tab.closable,
      }))}
      onChange={onChange}
      onEdit={(targetKey, action) => {
        if (action === 'remove' && typeof targetKey === 'string') {
          onRemove(targetKey);
        }
      }}
      type="editable-card"
      hideAdd
    />
  );
}
