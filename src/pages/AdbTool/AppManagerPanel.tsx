import React from 'react';
import { Button, Card, Input, Space, Typography } from 'antd';
import { PlayCircleOutlined, ClearOutlined } from '@ant-design/icons';

const { Text } = Typography;

interface AppManagerPanelProps {
  packageName: string;
  isClearing: boolean;
  isRestarting: boolean;
  onPackageNameChange: (value: string) => void;
  onClear: () => void;
  onRestart: () => void;
}

export const AppManagerPanel: React.FC<AppManagerPanelProps> = ({
  packageName,
  isClearing,
  isRestarting,
  onPackageNameChange,
  onClear,
  onRestart,
}) => {
  return (
    <Card title="应用管理" type="inner">
      <div style={{ marginBottom: '16px' }}>
        <Text strong>应用包名:</Text>
        <Input
          placeholder="例如: com.example.app"
          value={packageName}
          onChange={e => onPackageNameChange(e.target.value)}
          style={{ width: '100%', marginTop: '8px' }}
        />
      </div>

      <Space wrap>
        <Button
          type="primary"
          icon={<PlayCircleOutlined />}
          onClick={onRestart}
          loading={isRestarting}
        >
          启动应用
        </Button>
        <Button
          type="default"
          icon={<ClearOutlined />}
          onClick={onClear}
          loading={isClearing}
          danger
        >
          清理数据
        </Button>
      </Space>
    </Card>
  );
};
