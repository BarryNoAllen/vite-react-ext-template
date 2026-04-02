import React from 'react';
import { Card, Descriptions, Tag, Image } from 'antd';
import { AppstoreOutlined } from '@ant-design/icons';
import type { CardInfo } from '../types';
import PermissionStatus from './PermissionStatus';

interface CardInfoDisplayProps {
  data?: CardInfo;
  loading?: boolean;
}

const CardInfoDisplay: React.FC<CardInfoDisplayProps> = ({ data, loading = false }) => {
  if (!data && !loading) {
    return null;
  }

  return (
    <Card
      title={
        <span>
          <AppstoreOutlined style={{ marginRight: 8 }} />
          卡片信息
        </span>
      }
      loading={loading}
    >
      {data && (
        <>
          <Descriptions bordered column={2}>
            <Descriptions.Item label="包名" span={2}>
              {data.packageName}
            </Descriptions.Item>
            <Descriptions.Item label="应用名称">{data.appName}</Descriptions.Item>
            <Descriptions.Item label="版本号">
              <Tag color="blue">{data.version}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="开发者">{data.developer || '-'}</Descriptions.Item>
            <Descriptions.Item label="创建时间">{data.createTime || '-'}</Descriptions.Item>
            <Descriptions.Item label="更新时间">{data.updateTime || '-'}</Descriptions.Item>
            <Descriptions.Item label="应用描述" span={2}>
              {data.description || '-'}
            </Descriptions.Item>
            {data.icon && (
              <Descriptions.Item label="应用图标" span={2}>
                <Image
                  src={data.icon}
                  alt="应用图标"
                  width={64}
                  height={64}
                  style={{ borderRadius: 8 }}
                />
              </Descriptions.Item>
            )}
          </Descriptions>

          {data.permissionStatus && data.permissionList && (
            <PermissionStatus
              statusString={data.permissionStatus}
              permissionList={data.permissionList}
            />
          )}
        </>
      )}
    </Card>
  );
};

export default CardInfoDisplay;
