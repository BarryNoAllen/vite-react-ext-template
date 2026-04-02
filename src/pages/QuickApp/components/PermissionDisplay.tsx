import React from 'react';
import { Card, Table, Tag } from 'antd';
import { SafetyOutlined } from '@ant-design/icons';
import type { PermissionInfo } from '../types';

interface PermissionDisplayProps {
  data?: PermissionInfo;
  loading?: boolean;
}

const PermissionDisplay: React.FC<PermissionDisplayProps> = ({ data, loading = false }) => {
  if (!data && !loading) {
    return null;
  }

  const columns = [
    {
      title: '权限名称',
      dataIndex: 'name',
      key: 'name',
      width: '30%',
    },
    {
      title: '权限描述',
      dataIndex: 'description',
      key: 'description',
      width: '50%',
    },
    {
      title: '授权状态',
      dataIndex: 'isGranted',
      key: 'isGranted',
      width: '20%',
      render: (granted: boolean) => (
        <Tag color={granted ? 'green' : 'red'}>{granted ? '已授权' : '未授权'}</Tag>
      ),
    },
  ];

  return (
    <Card
      title={
        <span>
          <SafetyOutlined style={{ marginRight: 8 }} />
          权限信息
        </span>
      }
      loading={loading}
      style={{ marginTop: 16 }}
    >
      {data && (
        <>
          <div style={{ marginBottom: 16 }}>
            <Tag color="blue">包名: {data.packageName}</Tag>
            <Tag color="purple">权限数量: {data.permissions.length}</Tag>
          </div>
          <Table
            columns={columns}
            dataSource={data.permissions.map((perm, index) => ({
              key: index,
              ...perm,
            }))}
            pagination={false}
            size="small"
          />
        </>
      )}
    </Card>
  );
};

export default PermissionDisplay;
