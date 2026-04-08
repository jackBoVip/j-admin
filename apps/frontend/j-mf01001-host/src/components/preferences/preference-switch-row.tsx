/**
 * @file 偏好开关行组件。用于展示开关项及其描述信息。
 */
import { Switch, Typography } from 'antd';

/** 偏好开关行属性。 */
interface PreferenceSwitchRowProps {
  /** 标签文本。 */
  label: string;
  /** 描述文本。 */
  description: string;
  /** 当前开关状态。 */
  checked: boolean;
  /** 状态变更回调。 */
  onChange: (checked: boolean) => void;
}

/**
 * 偏好开关行。
 * @param label - 标签文本。
 * @param description - 描述文本。
 * @param checked - 当前状态。
 * @param onChange - 状态切换回调。
 * @returns 渲染结果。
 */
export function PreferenceSwitchRow({
  label,
  description,
  checked,
  onChange,
}: PreferenceSwitchRowProps) {
  return (
    <div className="preferences-switch-row">
      <div className="preferences-switch-copy">
        <Typography.Text strong className="preferences-label">
          {label}
        </Typography.Text>
        <Typography.Text type="secondary" className="preferences-description">
          {description}
        </Typography.Text>
      </div>
      <Switch checked={checked} onChange={onChange} />
    </div>
  );
}
