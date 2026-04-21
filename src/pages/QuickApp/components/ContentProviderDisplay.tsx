import React from 'react';
import { Card, Descriptions, Tag, Alert } from 'antd';
import { DatabaseOutlined } from '@ant-design/icons';
import type { ContentProviderStatus } from '../types';

interface ContentProviderDisplayProps {
  data?: ContentProviderStatus;
  loading?: boolean;
}

const ContentProviderDisplay: React.FC<ContentProviderDisplayProps> = ({
  data,
  loading = false,
}) => {
  if (!data && !loading) {
    return null;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'green';
      case 'inactive':
        return 'orange';
      case 'error':
        return 'red';
      default:
        return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return '正常';
      case 'inactive':
        return '未激活';
      case 'error':
        return '异常';
      default:
        return '未知';
    }
  };

  return (
    <Card
      title={
        <span>
          <DatabaseOutlined style={{ marginRight: 8 }} />
          ContentProvider 状态
        </span>
      }
      loading={loading}
      style={{ marginTop: 16 }}
    >
      {data && (
        <>
          {data.status === 'error' && data.errorMessage && (
            <Alert
              message="ContentProvider 异常"
              description={data.errorMessage}
              type="error"
              showIcon
              style={{ marginBottom: 16 }}
            />
          )}
          <Descriptions bordered column={2}>
            <Descriptions.Item label="包名" span={2}>
              {data.packageName}
            </Descriptions.Item>
            <Descriptions.Item label="Provider 名称" span={2}>
              {data.providerName}
            </Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={getStatusColor(data.status)}>{getStatusText(data.status)}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="最后检查时间">{data.lastCheckTime || '-'}</Descriptions.Item>
          </Descriptions>
        </>
      )}
    </Card>
  );
};

export default ContentProviderDisplay;
