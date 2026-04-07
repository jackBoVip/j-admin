import { Switch, Typography } from 'antd';

interface PreferenceSwitchRowProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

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
