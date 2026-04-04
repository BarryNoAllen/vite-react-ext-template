import React from 'react';
import { Badge, Tooltip, Row, Col, Tag } from 'antd';

interface PermissionStatusProps {
  statusString: string; // 32位01字符串
  permissionList: string[]; // 权限名称列表
}

const PermissionStatus: React.FC<PermissionStatusProps> = ({ statusString, permissionList }) => {
  // 确保字符串长度为32
  const normalizedStatus = statusString.padStart(32, '0').slice(-32);

  // 从右往左遍历，与权限列表匹配
  const permissions = permissionList.map((permission, index) => {
    const statusIndex = 31 - index; // 从右往左
    const isEnabled = normalizedStatus[statusIndex] === '1';

    return {
      name: permission,
      enabled: isEnabled,
      index: statusIndex + 1, // 从1开始计数
    };
  });

  // 按状态分组
  const enabledPermissions = permissions.filter(p => p.enabled);
  const disabledPermissions = permissions.filter(p => !p.enabled);

  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <Tag color="blue">权限状态</Tag>
        <div>
          <Badge
            count={enabledPermissions.length}
            showZero
            color="green"
            style={{ marginRight: 8 }}
          />
          <Badge count={disabledPermissions.length} showZero color="red" />
        </div>
      </div>

      <Row gutter={[8, 8]}>
        {permissions.map((permission, index) => (
          <Col key={index} span={8}>
            <Tooltip
              title={`权限: ${permission.name}\n状态: ${permission.enabled ? '开启' : '未开启'}\n位置: 第${permission.index}位`}
            >
              <div
                style={{
                  padding: '4px 8px',
                  borderRadius: 4,
                  backgroundColor: 'var(--ant-color-bg-container)',
                  border: `1px solid ${permission.enabled ? '#91d5ff' : '#ffccc7'}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: 12,
                }}
              >
                <span
                  style={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    color: 'var(--ant-color-text-secondary)',
                  }}
                >
                  {permission.name}
                </span>
                <span
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    backgroundColor: permission.enabled ? '#52c41a' : '#ff4d4f',
                    display: 'inline-block',
                  }}
                />
              </div>
            </Tooltip>
          </Col>
        ))}
      </Row>
    </div>
  );
};

export default PermissionStatus;
