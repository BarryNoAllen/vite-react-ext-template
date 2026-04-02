import React, { useState } from 'react';
import { message } from 'antd';
import QueryForm from './components/QueryForm';
import CardInfoDisplay from './components/CardInfoDisplay';
import PermissionDisplay from './components/PermissionDisplay';
import ContentProviderDisplay from './components/ContentProviderDisplay';
import type { QueryParams, QueryResult } from './types';

const QuickApp: React.FC = () => {
  const [queryResult, setQueryResult] = useState<QueryResult>({
    loading: false,
  });

  const handleQuery = async (params: QueryParams) => {
    setQueryResult({ loading: true });

    try {
      await Promise.all([
        fetchCardInfo(params),
        fetchPermissionInfo(params),
        fetchContentProviderStatus(params),
      ]);
    } catch {
      message.error('查询失败，请重试');
      setQueryResult(prev => ({
        ...prev,
        loading: false,
        error: '查询失败',
      }));
    }
  };

  const fetchCardInfo = async (params: QueryParams) => {
    await new Promise(resolve => setTimeout(resolve, 500));

    // 32位权限状态字符串（示例）
    const permissionStatus = '10101010101010101010101010101010';

    // 32个权限名称列表
    const permissionList = [
      'system.router',
      'system.power',
      'system.storage',
      'system.network',
      'system.location',
      'system.camera',
      'system.microphone',
      'system.bluetooth',
      'system.wifi',
      'system.sms',
      'system.phone',
      'system.contact',
      'system.calendar',
      'system.clipboard',
      'system.screen',
      'system.audio',
      'system.video',
      'system.file',
      'system.push',
      'system.notification',
      'system.battery',
      'system.sensors',
      'system.display',
      'system.keyboard',
      'system.mouse',
      'system.touch',
      'system.gesture',
      'system.speech',
      'system.tts',
      'system.vibration',
      'system.led',
      'system.nfc',
    ];

    const mockData = {
      packageName: params.packageName,
      appName: '示例快应用',
      version: '1.0.0',
      developer: '开发者',
      createTime: '2024-01-01 10:00:00',
      updateTime: '2024-04-01 15:30:00',
      description: '这是一个示例快应用描述',
      permissionStatus,
      permissionList,
    };

    setQueryResult(prev => ({
      ...prev,
      cardInfo: mockData,
    }));
  };

  const fetchPermissionInfo = async (params: QueryParams) => {
    await new Promise(resolve => setTimeout(resolve, 600));

    const mockData = {
      packageName: params.packageName,
      permissions: [
        {
          name: 'READ_PHONE_STATE',
          description: '读取手机状态',
          isGranted: true,
        },
        {
          name: 'ACCESS_FINE_LOCATION',
          description: '访问精确位置',
          isGranted: false,
        },
        {
          name: 'CAMERA',
          description: '相机权限',
          isGranted: true,
        },
        {
          name: 'RECORD_AUDIO',
          description: '录音权限',
          isGranted: false,
        },
      ],
    };

    setQueryResult(prev => ({
      ...prev,
      permissionInfo: mockData,
    }));
  };

  const fetchContentProviderStatus = async (params: QueryParams) => {
    await new Promise(resolve => setTimeout(resolve, 400));

    const mockData = {
      packageName: params.packageName,
      providerName: `${params.packageName}.provider.DataProvider`,
      status: 'active' as const,
      lastCheckTime: new Date().toLocaleString(),
    };

    setQueryResult(prev => ({
      ...prev,
      contentProviderStatus: mockData,
      loading: false,
    }));
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ flexShrink: 0, paddingBottom: 16 }}>
        <h1>快应用查询工具</h1>
        <QueryForm onQuery={handleQuery} loading={queryResult.loading} />
      </div>

      <div style={{ flex: 1, overflowY: 'auto', paddingRight: 8, paddingBottom: 16 }}>
        <CardInfoDisplay
          data={queryResult.cardInfo}
          loading={queryResult.loading && !queryResult.cardInfo}
        />

        <PermissionDisplay
          data={queryResult.permissionInfo}
          loading={queryResult.loading && !queryResult.permissionInfo}
        />

        <ContentProviderDisplay
          data={queryResult.contentProviderStatus}
          loading={queryResult.loading && !queryResult.contentProviderStatus}
        />
      </div>
    </div>
  );
};

export default QuickApp;
